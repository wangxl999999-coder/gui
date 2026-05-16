import { useState, useEffect, useRef } from 'react';
import { settingsAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

const STATIC_SOUNDS = [
  { id: 'rain', name: '雨声', icon: '🌧️', url: 'https://assets.mixkit.co/sfx/preview/mixkit-light-rain-ambience-17.mp3' },
  { id: 'wind', name: '风声', icon: '💨', url: 'https://assets.mixkit.co/sfx/preview/mixkit-wind-howling-in-the-forest-1272.mp3' },
  { id: 'footsteps', name: '脚步声', icon: '👣', url: 'https://assets.mixkit.co/sfx/preview/mixkit-creaking-wooden-floor-steps-129.mp3' },
  { id: 'thunder', name: '雷声', icon: '⚡', url: 'https://assets.mixkit.co/sfx/preview/mixkit-thunder-close-rumble-1206.mp3' },
  { id: 'whisper', name: '低语', icon: '🗣️', url: 'https://assets.mixkit.co/sfx/preview/mixkit-ghostly-whispers-of-the-night-1259.mp3' },
  { id: 'crickets', name: '虫鸣', icon: '🦗', url: 'https://assets.mixkit.co/sfx/preview/mixkit-crickets-chirping-at-night-1332.mp3' }
];

function BackgroundSound() {
  const { isAuthenticated } = useAuthStore();
  const [sounds, setSounds] = useState(STATIC_SOUNDS);
  const [activeSounds, setActiveSounds] = useState({});
  const [showPanel, setShowPanel] = useState(false);
  const audioRefs = useRef({});

  useEffect(() => {
    loadSounds();
    if (isAuthenticated) {
      loadUserSettings();
    }
  }, [isAuthenticated]);

  const loadSounds = async () => {
    try {
      const res = await settingsAPI.getSounds();
      if (res.data && res.data.length > 0) {
        setSounds(res.data);
      }
    } catch (err) {
      console.error('加载音效列表失败:', err);
    }
  };

  const loadUserSettings = async () => {
    try {
      const res = await settingsAPI.getSoundSettings();
      const settings = {};
      res.data.forEach(s => {
        settings[s.sound_type] = {
          volume: s.volume,
          enabled: s.enabled
        };
      });
      setActiveSounds(settings);
    } catch (err) {
      console.error('加载音效设置失败:', err);
    }
  };

  const toggleSound = async (soundId) => {
    const current = activeSounds[soundId]?.enabled || false;
    const newSettings = {
      ...activeSounds,
      [soundId]: {
        ...activeSounds[soundId],
        enabled: !current
      }
    };
    setActiveSounds(newSettings);

    if (audioRefs.current[soundId]) {
      if (!current) {
        audioRefs.current[soundId].volume = newSettings[soundId].volume || 0.5;
        audioRefs.current[soundId].loop = true;
        audioRefs.current[soundId].play().catch(() => {});
      } else {
        audioRefs.current[soundId].pause();
      }
    }

    if (isAuthenticated) {
      try {
        await settingsAPI.setSoundSettings({
          sound_type: soundId,
          volume: newSettings[soundId].volume || 0.5,
          enabled: !current
        });
      } catch (err) {
        console.error('保存设置失败:', err);
      }
    }
  };

  const updateVolume = async (soundId, volume) => {
    const newSettings = {
      ...activeSounds,
      [soundId]: {
        ...activeSounds[soundId],
        volume: volume
      }
    };
    setActiveSounds(newSettings);

    if (audioRefs.current[soundId]) {
      audioRefs.current[soundId].volume = volume;
    }

    if (isAuthenticated) {
      try {
        await settingsAPI.setSoundSettings({
          sound_type: soundId,
          volume: volume,
          enabled: activeSounds[soundId]?.enabled || false
        });
      } catch (err) {
        console.error('保存设置失败:', err);
      }
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="bg-gray-800 hover:bg-gray-700 text-gray-100 w-12 h-12 rounded-full flex items-center justify-center shadow-lg border border-gray-600 transition-colors"
        title="背景音效"
      >
        🔊
      </button>

      {showPanel && (
        <div className="absolute bottom-16 right-0 bg-gray-800 rounded-xl p-4 shadow-xl border border-gray-600 w-72">
          <h3 className="text-gray-100 font-bold mb-4 flex items-center gap-2">
            <span>🎵</span>
            背景音效
          </h3>
          <div className="space-y-4">
            {sounds.map((sound) => (
              <div key={sound.id} className="bg-gray-700 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-200 flex items-center gap-2">
                    <span>{sound.icon}</span>
                    {sound.name}
                  </span>
                  <button
                    onClick={() => toggleSound(sound.id)}
                    className={`w-10 h-5 rounded-full transition-colors ${
                      activeSounds[sound.id]?.enabled
                        ? 'bg-red-500'
                        : 'bg-gray-500'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full transition-transform ${
                        activeSounds[sound.id]?.enabled
                          ? 'translate-x-5'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                {activeSounds[sound.id]?.enabled && (
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={activeSounds[sound.id]?.volume || 0.5}
                    onChange={(e) => updateVolume(sound.id, parseFloat(e.target.value))}
                    className="w-full accent-red-500"
                  />
                )}
                <audio
                  ref={(el) => (audioRefs.current[sound.id] = el)}
                  src={sound.url}
                  preload="none"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default BackgroundSound;
