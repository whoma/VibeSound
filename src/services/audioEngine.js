const WAVE_TYPE_MAP = {
  dreamy: 'sine',
  fantasy: 'sine',
  nordic: 'sine',
  calm: 'sine',
  nature: 'sine',
  chinese: 'sine',
  upbeat: 'square',
  rock: 'square',
  latin: 'square',
  electronic: 'sawtooth',
  cyber: 'sawtooth',
  jazz: 'triangle',
};

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.analyser = null;
    this.frequencyData = null;
    this.timeDomainData = null;
  }

  async init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (!this.analyser) {
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.8;
      this.analyser.connect(this.ctx.destination);

      const bufferLength = this.analyser.frequencyBinCount;
      this.frequencyData = new Uint8Array(bufferLength);
      this.timeDomainData = new Uint8Array(bufferLength);
    }

    return this;
  }

  getFrequencyData() {
    if (!this.analyser) return null;
    this.analyser.getByteFrequencyData(this.frequencyData);
    return this.frequencyData;
  }

  getTimeDomainData() {
    if (!this.analyser) return null;
    this.analyser.getByteTimeDomainData(this.timeDomainData);
    return this.timeDomainData;
  }

  getWaveType(musicType) {
    return WAVE_TYPE_MAP[musicType] || 'sine';
  }

  playMelody(music) {
    if (!this.ctx || !this.analyser) return 0;

    const { scale, tempo, type } = music;
    const noteCount = 12 + Math.floor(Math.random() * 8);
    const noteDuration = 60 / tempo;
    let currentTime = this.ctx.currentTime;
    const startTime = currentTime;

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0.3, currentTime);
    masterGain.connect(this.analyser);

    const waveType = this.getWaveType(type);

    for (let i = 0; i < noteCount; i++) {
      const freq = scale[Math.floor(Math.random() * scale.length)];
      const octaveShift = Math.random() > 0.7 ? 2 : 1;
      const finalFreq = freq * octaveShift;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = waveType;
      osc.frequency.setValueAtTime(finalFreq, currentTime);

      const attackTime = noteDuration * 0.1;
      const decayTime = noteDuration * 0.7;
      gain.gain.setValueAtTime(0, currentTime);
      gain.gain.linearRampToValueAtTime(0.5, currentTime + attackTime);
      gain.gain.exponentialRampToValueAtTime(
        0.01,
        currentTime + attackTime + decayTime
      );

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(currentTime);
      osc.stop(currentTime + noteDuration);

      currentTime += noteDuration * (Math.random() > 0.8 ? 0.5 : 1);
    }

    const totalDuration = (currentTime - startTime) * 1000 + 500;

    masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(
      0,
      this.ctx.currentTime + totalDuration / 1000
    );

    return totalDuration;
  }
}

export const audioEngine = new AudioEngine();
