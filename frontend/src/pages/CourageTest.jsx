import { useState, useEffect } from 'react';
import { gameAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

const STATIC_QUESTIONS = [
  { id: 1, question: '你敢一个人在深夜看恐怖电影吗？', options: [{ text: '完全不敢', score: 0 }, { text: '需要开灯', score: 20 }, { text: '可以关灯看', score: 50 }, { text: '毫无压力', score: 100 }] },
  { id: 2, question: '你敢一个人在墓地过夜吗？', options: [{ text: '绝对不行', score: 0 }, { text: '白天可以', score: 20 }, { text: '天黑前离开', score: 50 }, { text: '可以过夜', score: 100 }] },
  { id: 3, question: '听到奇怪的声音，你会？', options: [{ text: '吓得发抖', score: 0 }, { text: '叫人陪我', score: 20 }, { text: '小心查看', score: 50 }, { text: '主动探究', score: 100 }] },
  { id: 4, question: '玩笔仙/碟仙这类游戏？', options: [{ text: '绝对不碰', score: 0 }, { text: '别人玩我看着', score: 20 }, { text: '人多的时候敢玩', score: 50 }, { text: '经常玩', score: 100 }] },
  { id: 5, question: '如果看到鬼，你会？', options: [{ text: '直接吓晕', score: 0 }, { text: '尖叫逃跑', score: 20 }, { text: '装没看见', score: 50 }, { text: '上去打招呼', score: 100 }] },
  { id: 6, question: '你敢去传说中的凶宅探险吗？', options: [{ text: '绝不', score: 0 }, { text: '白天可以', score: 20 }, { text: '有人陪就去', score: 50 }, { text: '单独也敢去', score: 100 }] },
  { id: 7, question: '午夜12点照镜子？', options: [{ text: '不敢', score: 0 }, { text: '快速照一下', score: 20 }, { text: '正常洗漱', score: 50 }, { text: '特意欣赏', score: 100 }] },
  { id: 8, question: '做了噩梦之后？', options: [{ text: '不敢睡觉了', score: 0 }, { text: '开灯睡', score: 20 }, { text: '继续睡', score: 50 }, { text: '回味梦境', score: 100 }] },
];

function CourageTest() {
  const { user } = useAuthStore();
  const [questions, setQuestions] = useState(STATIC_QUESTIONS);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [ranking, setRanking] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    loadQuestions();
    loadRanking();
  }, []);

  const loadQuestions = async () => {
    try {
      const res = await gameAPI.getQuestions();
      if (res.data && res.data.length > 0) {
        setQuestions(res.data);
      }
    } catch (err) {
      console.error('加载问题失败:', err);
    }
  };

  const loadRanking = async () => {
    try {
      const res = await gameAPI.getRanking();
      setRanking(res.data);
    } catch (err) {
      console.error('加载排行失败:', err);
    }
  };

  const startGame = () => {
    setGameStarted(true);
    setCurrentQuestion(0);
    setAnswers([]);
    setShowResult(false);
    setResult(null);
    setStartTime(Date.now());
  };

  const handleAnswer = (optionIndex) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = {
      questionId: questions[currentQuestion].id,
      optionIndex
    };
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      submitTest(newAnswers);
    }
  };

  const submitTest = async (finalAnswers) => {
    try {
      const duration = Math.floor((Date.now() - startTime) / 1000);
      const res = await gameAPI.submitTest({ answers: finalAnswers, duration });
      setResult(res.data);
      setShowResult(true);
      loadRanking();
    } catch (err) {
      console.error('提交失败:', err);
    }
  };

  if (!gameStarted) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="text-7xl mb-6 animate-pulse">👻</div>
        <h1 className="text-4xl font-bold text-gray-100 mb-4">胆量测试</h1>
        <p className="text-gray-400 mb-8 text-lg">
          你有多勇敢？完成8道心理测试题，看看你的胆量能达到哪个冥界等级！
        </p>
        <div className="bg-gray-800 rounded-xl p-6 mb-8 text-left">
          <h3 className="font-bold text-gray-100 mb-3">🎮 游戏规则</h3>
          <ul className="text-gray-400 space-y-2">
            <li>• 共8道题目，每题选择最符合你的答案</li>
            <li>• 根据答案计算你的胆量指数</li>
            <li>• 完成测试可获得相应积分奖励</li>
            <li>• 看看你在胆量排行中的位置！</li>
          </ul>
        </div>
        <button
          onClick={startGame}
          className="bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-700 hover:to-purple-700 text-white text-xl px-10 py-4 rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-red-900/30"
        >
          开始测试 🎯
        </button>

        {ranking.length > 0 && (
          <div className="mt-12">
            <h3 className="text-xl font-bold text-gray-100 mb-4">🏆 胆量排行</h3>
            <div className="bg-gray-800 rounded-xl overflow-hidden">
              {ranking.slice(0, 5).map((item, index) => (
                <div key={item.id} className="flex items-center gap-4 p-4 border-b border-gray-700 last:border-0">
                  <span className="text-2xl font-bold w-8 text-center">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                  </span>
                  <span className="text-gray-100 flex-1 text-left">{item.username}</span>
                  <span className="text-red-400 font-bold">{item.max_score} 分</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (showResult && result) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="text-8xl mb-6">{result.level.icon}</div>
        <h1 className="text-3xl font-bold text-gray-100 mb-2">测试完成！</h1>
        <p className="text-2xl text-red-400 font-bold mb-6">
          你的胆量等级：{result.level.name}
        </p>
        
        <div className="bg-gray-800 rounded-xl p-6 mb-8">
          <div className="text-5xl font-bold text-gray-100 mb-2">{result.score}</div>
          <p className="text-gray-400">胆量指数</p>
          <div className="mt-4 pt-4 border-t border-gray-700">
            <p className="text-green-400 text-lg">🎁 +{result.points} 积分</p>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={startGame}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg transition-colors"
          >
            再测一次
          </button>
          <button
            onClick={() => setGameStarted(false)}
            className="bg-gray-600 hover:bg-gray-500 text-white px-8 py-3 rounded-lg transition-colors"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const totalQuestions = questions.length;
  const progress = Math.round(((currentQuestion + 1) / totalQuestions) * 100);
  const progressWidth = ((currentQuestion + 1) / totalQuestions) * 100;

  return (
    <div className="max-w-2xl mx-auto py-16">
      <div className="mb-8">
        <div className="flex justify-between text-gray-400 mb-3">
          <span>问题 {currentQuestion + 1} / {totalQuestions}</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-red-600 to-purple-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progressWidth}%` }}
          />
        </div>
      </div>

      <div className="bg-gray-800 rounded-xl p-8 mb-8 border border-gray-700">
        <h2 className="text-2xl font-bold text-gray-100 mb-8 text-center">
          {question?.question}
        </h2>

        <div className="space-y-4">
          {question?.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(index)}
              className="w-full text-left p-4 bg-gray-700 hover:bg-gray-600 rounded-xl text-gray-200 transition-all hover:scale-102 border border-transparent hover:border-red-500"
            >
              <span className="inline-block w-8 h-8 bg-gray-600 rounded-full text-center leading-8 mr-3 font-bold">
                {String.fromCharCode(65 + index)}
              </span>
              {option.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CourageTest;
