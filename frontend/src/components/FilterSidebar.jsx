const FilterSidebar = ({ filters, setFilters }) => {
  const types = ['短篇', '长篇', '灵异', '悬疑'];
  const scenes = ['校园', '医院', '乡村', '民间'];
  const lengths = ['短篇', '连载'];
  const sortOptions = [
    { value: 'new', label: '最新发布' },
    { value: 'popular', label: '最受欢迎' },
    { value: 'rating', label: '最高评分' },
  ];

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? '' : value,
      page: 1,
    }));
  };

  return (
    <div className="w-64 flex-shrink-0">
      <div className="bg-dark-800 rounded-xl p-6 border border-dark-600 sticky top-24">
        <h3 className="text-lg font-bold text-white mb-4">筛选条件</h3>

        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-400 mb-2">类型</h4>
          <div className="flex flex-wrap gap-2">
            {types.map((type) => (
              <button
                key={type}
                onClick={() => handleFilterChange('type', type)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  filters.type === type
                    ? 'bg-accent-red text-white'
                    : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-400 mb-2">场景</h4>
          <div className="flex flex-wrap gap-2">
            {scenes.map((scene) => (
              <button
                key={scene}
                onClick={() => handleFilterChange('scene', scene)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  filters.scene === scene
                    ? 'bg-accent-red text-white'
                    : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                }`}
              >
                {scene}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-400 mb-2">篇幅</h4>
          <div className="flex flex-wrap gap-2">
            {lengths.map((length) => (
              <button
                key={length}
                onClick={() => handleFilterChange('length', length)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  filters.length === length
                    ? 'bg-accent-red text-white'
                    : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                }`}
              >
                {length}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-400 mb-2">排序</h4>
          <select
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="w-full bg-dark-700 border border-dark-500 rounded-lg px-3 py-2 text-white"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setFilters({ type: '', scene: '', length: '', sort: 'new', page: 1 })}
          className="w-full py-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          重置筛选
        </button>
      </div>
    </div>
  );
};

export default FilterSidebar;
