import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';

const SubmissionReview = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    loadSubmissions();
  }, [filter]);

  const loadSubmissions = async () => {
    try {
      const res = await adminAPI.getSubmissions(filter);
      setSubmissions(res.data);
    } catch (err) {
      console.error('Failed to load submissions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (status) => {
    try {
      await adminAPI.reviewSubmission(selectedSubmission.id, {
        status,
        adminNotes,
      });
      setSelectedSubmission(null);
      setAdminNotes('');
      loadSubmissions();
    } catch (err) {
      console.error('Failed to review submission:', err);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">📋 投稿审核</h2>
        <div className="flex gap-2">
          {['pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                filter === status
                  ? 'bg-accent-red text-white'
                  : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
              }`}
            >
              {status === 'pending' ? '待审核' : status === 'approved' ? '已通过' : '已拒绝'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-400">加载中...</div>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="bg-dark-800 rounded-xl p-6 border border-dark-600"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">{sub.title}</h3>
                  <p className="text-sm text-gray-400 mt-1">投稿人: {sub.username}</p>
                </div>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-dark-600 text-gray-300 text-sm rounded-full">
                    {sub.type}
                  </span>
                  <span className="px-3 py-1 bg-dark-600 text-gray-300 text-sm rounded-full">
                    {sub.scene}
                  </span>
                </div>
              </div>

              <p className="text-gray-300 mb-4 line-clamp-3">{sub.content}</p>

              {filter === 'pending' && (
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setSelectedSubmission(sub)}
                    className="btn-primary"
                  >
                    审核
                  </button>
                </div>
              )}

              {sub.admin_notes && (
                <div className="mt-4 p-3 bg-dark-700 rounded-lg">
                  <p className="text-sm text-gray-400">审核意见: {sub.admin_notes}</p>
                </div>
              )}
            </div>
          ))}

          {submissions.length === 0 && (
            <div className="text-center py-12 text-gray-400">暂无投稿</div>
          )}
        </div>
      )}

      {selectedSubmission && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-800 rounded-xl p-6 border border-dark-600 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">审核投稿</h3>

            <div className="mb-4">
              <h4 className="text-lg font-medium text-white mb-2">{selectedSubmission.title}</h4>
              <p className="text-gray-300 whitespace-pre-wrap">{selectedSubmission.content}</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">审核意见</label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="input-field w-full"
                rows={3}
                placeholder="输入审核意见..."
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setSelectedSubmission(null)}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                onClick={() => handleReview('rejected')}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
              >
                拒绝
              </button>
              <button
                onClick={() => handleReview('approved')}
                className="btn-primary"
              >
                通过
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionReview;
