import { useState, useCallback } from 'react';
import { MUSIC_COLLECTION, DEFAULT_SENSITIVITY, COOLDOWN_MS } from './constants/music';
import { audioEngine } from './services/audioEngine';
import { useDeviceMotion, requestMotionPermission } from './hooks/useDeviceMotion';
import { usePlayHistory } from './hooks/usePlayHistory';
import WaveformCanvas from './components/Visualizer/WaveformCanvas';
import Controls from './components/Controls/Controls';
import History from './components/History/History';
import Particles from './components/Particles';
import './App.css';

export default function App() {
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sensitivity, setSensitivity] = useState(DEFAULT_SENSITIVITY);
  const [currentMusic, setCurrentMusic] = useState(null);
  const [status, setStatus] = useState('点击下方按钮开始');
  const { history, addRecord } = usePlayHistory();

  const playRandomMusic = useCallback(() => {
    const music =
      MUSIC_COLLECTION[Math.floor(Math.random() * MUSIC_COLLECTION.length)];
    setIsPlaying(true);
    setCurrentMusic(music.name);
    setStatus('正在播放...');
    addRecord(music.name);

    const duration = audioEngine.playMelody(music);

    setTimeout(() => {
      setIsPlaying(false);
      setCurrentMusic(null);
      setStatus('正在监听震动...轻轻摇晃手机');
    }, duration);
  }, [addRecord]);

  const motionData = useDeviceMotion({
    sensitivity,
    enabled: isListening,
    cooldownMs: COOLDOWN_MS,
    onShake: playRandomMusic,
  });

  const handleToggle = useCallback(async () => {
    if (isListening) {
      setIsListening(false);
      setStatus('已停止监听');
      return;
    }

    try {
      await audioEngine.init();
      await requestMotionPermission();
      setIsListening(true);
      setStatus('正在监听震动...轻轻摇晃手机');
    } catch (err) {
      setStatus(err.message);
    }
  }, [isListening]);

  return (
    <>
      <Particles />
      <div className="container">
        <h1 className="title">VibeSound</h1>
        <p className="subtitle">摇一摇手机，播放随机音乐</p>

        <WaveformCanvas isPlaying={isPlaying} />

        {currentMusic && <div className="music-name">{currentMusic}</div>}
        <p className="status">{status}</p>

        <Controls
          isListening={isListening}
          sensitivity={sensitivity}
          onToggle={handleToggle}
          onSensitivityChange={setSensitivity}
        />

        <History records={history} />

        {isListening && (
          <div className="debug">
            加速度: {motionData.shake.toFixed(2)} | 阈值:{' '}
            {motionData.threshold.toFixed(1)}
          </div>
        )}
      </div>
    </>
  );
}
