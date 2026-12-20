let audioCtx: AudioContext | null = null;
let masterVolume = 1; // 0.0 to 1.0
let bgmEnabled = true;
let sfxEnabled = true;
let ambientWindGain: GainNode | null = null;

try {
  const savedVol = localStorage.getItem('bintoro_volume');
  if (savedVol !== null) {
    const parsed = Number(savedVol);
    if (Number.isFinite(parsed)) masterVolume = Math.max(0, Math.min(1, parsed / 100));
  }
  const savedBgm = localStorage.getItem('bintoro_bgm_enabled');
  if (savedBgm !== null) bgmEnabled = savedBgm === 'true';
  const savedSfx = localStorage.getItem('bintoro_sfx_enabled');
  if (savedSfx !== null) sfxEnabled = savedSfx === 'true';
} catch {
  // Ignore storage access issues
}

const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

type AudioChannel = 'sfx' | 'bgm' | 'ambient';

export const playTone = (
  frequency: number,
  type: OscillatorType,
  duration: number,
  vol = 0.1,
  channel: AudioChannel = 'sfx'
) => {
  if (masterVolume <= 0.001) return;
  if (channel === 'sfx' && !sfxEnabled) return;
  if ((channel === 'bgm' || channel === 'ambient') && !bgmEnabled) return;

  const finalVol = vol * masterVolume;
  if (finalVol <= 0.0005) return;

  try {
    const ctx = initAudio();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    gainNode.gain.setValueAtTime(finalVol, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // Audio might be blocked by browser policy until user interaction
  }
};

export const playSound = {
  getVolumePercent: () => Math.round(masterVolume * 100),
  isBgmEnabled: () => bgmEnabled,
  isSfxEnabled: () => sfxEnabled,

  setVolume: (percent: number) => {
    const clamped = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 100));
    masterVolume = clamped / 100;
    try {
      localStorage.setItem('bintoro_volume', String(Math.round(clamped)));
    } catch {
      // ignore
    }
    if (ambientWindGain && audioCtx) {
      const target = bgmEnabled ? 0.018 * masterVolume : 0;
      ambientWindGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.05);
    }
  },

  setBgmEnabled: (enabled: boolean) => {
    bgmEnabled = enabled;
    try {
      localStorage.setItem('bintoro_bgm_enabled', String(enabled));
    } catch {
      // ignore
    }
    if (ambientWindGain && audioCtx) {
      const target = enabled ? 0.018 * masterVolume : 0;
      ambientWindGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.05);
    }
    if (!enabled) {
      playSound.stopBGM();
      playSound.stopAmbient();
    }
  },

  setSfxEnabled: (enabled: boolean) => {
    sfxEnabled = enabled;
    try {
      localStorage.setItem('bintoro_sfx_enabled', String(enabled));
    } catch {
      // ignore
    }
  },

  step: () => playTone(150, 'triangle', 0.05, 0.025, 'sfx'),
  click: () => playTone(600, 'sine', 0.09, 0.055, 'sfx'),
  action: () => playTone(440, 'square', 0.1, 0.035, 'sfx'),
  hint: () => {
    playTone(392, 'sine', 0.16, 0.05, 'sfx');
    setTimeout(() => playTone(494, 'sine', 0.22, 0.045, 'sfx'), 120);
  },
  success: () => {
    playTone(440, 'sine', 0.12, 0.055, 'sfx');
    setTimeout(() => playTone(659, 'sine', 0.2, 0.055, 'sfx'), 90);
  },
  fail: () => {
    // Gentle warm wood-like downward chime instead of harsh sawtooth buzz
    playTone(293.66, 'triangle', 0.22, 0.045, 'sfx');
    setTimeout(() => playTone(220, 'triangle', 0.28, 0.04, 'sfx'), 140);
  },
  victory: () => {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 'triangle', 0.35, 0.06, 'sfx'), i * 140);
    });
  },
  slash: () => {
    playTone(520, 'sawtooth', 0.06, 0.032, 'sfx');
    setTimeout(() => playTone(260, 'triangle', 0.09, 0.035, 'sfx'), 35);
  },
  hit: () => {
    playTone(185, 'square', 0.08, 0.045, 'sfx');
    setTimeout(() => playTone(120, 'triangle', 0.1, 0.05, 'sfx'), 30);
  },
  hurt: () => {
    playTone(210, 'triangle', 0.16, 0.055, 'sfx');
    setTimeout(() => playTone(145, 'triangle', 0.18, 0.05, 'sfx'), 70);
  },
  dodge: () => {
    playTone(340, 'sine', 0.07, 0.04, 'sfx');
    setTimeout(() => playTone(480, 'sine', 0.08, 0.03, 'sfx'), 45);
  },
  wave: () => {
    playTone(240, 'sine', 0.18, 0.03, 'sfx');
    setTimeout(() => playTone(320, 'sine', 0.22, 0.028, 'sfx'), 90);
  },

  ambientIntervals: [] as ReturnType<typeof setInterval>[],
  ambientWindNode: null as AudioBufferSourceNode | null,
  isPlayingAmbient: false,

  playAmbient: () => {
    if (!bgmEnabled || playSound.isPlayingAmbient) return;
    playSound.isPlayingAmbient = true;

    try {
      const ctx = initAudio();
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;

      const gain = ctx.createGain();
      gain.gain.value = 0.018 * masterVolume;
      ambientWindGain = gain;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start();
      playSound.ambientWindNode = noise;
    } catch {
      // Ignore Web Audio errors before interaction
    }

    playSound.ambientIntervals.push(
      setInterval(() => {
        if (!playSound.isPlayingAmbient || !bgmEnabled) return;
        if (Math.random() < 0.4) {
          const freq = 2000 + Math.random() * 1000;
          playTone(freq, 'sine', 0.1, 0.008, 'ambient');
          setTimeout(() => playTone(freq + 300, 'sine', 0.1, 0.006, 'ambient'), 150);
        }
      }, 3200)
    );
  },

  stopAmbient: () => {
    playSound.isPlayingAmbient = false;
    playSound.ambientIntervals.forEach(clearInterval);
    playSound.ambientIntervals = [];
    if (playSound.ambientWindNode) {
      try {
        playSound.ambientWindNode.stop();
        playSound.ambientWindNode.disconnect();
      } catch {
        // ignore
      }
      playSound.ambientWindNode = null;
    }
    ambientWindGain = null;
  },

  bgmInterval: null as ReturnType<typeof setInterval> | null,
  isPlayingBgm: false,

  playBGM: () => {
    if (!bgmEnabled || playSound.isPlayingBgm) return;
    playSound.isPlayingBgm = true;

    // Javanese Slendro pentatonic scale (C, D, F, G, A)
    const slendro = [261.63, 293.66, 349.23, 392.0, 440.0];
    const pattern = [0, 1, 2, 1, 3, 2, 1, 2, 4, 3, 2, 1, 2, 1, 0, 0];

    let step = 0;
    playSound.bgmInterval = setInterval(() => {
      if (!playSound.isPlayingBgm || !bgmEnabled) {
        if (playSound.bgmInterval) clearInterval(playSound.bgmInterval);
        playSound.bgmInterval = null;
        return;
      }

      // Main melody (Saron/Bonang feel)
      const noteIdx = pattern[step % pattern.length];
      playTone(slendro[noteIdx], 'sine', 0.45, 0.032, 'bgm');

      // Warm Kempul/Gong accent every 4 beats
      if (step % 4 === 0 && step !== 0) {
        playTone(130.81, 'triangle', 1.1, 0.055, 'bgm');
      }

      step++;
    }, 440);
  },

  stopBGM: () => {
    playSound.isPlayingBgm = false;
    if (playSound.bgmInterval) {
      clearInterval(playSound.bgmInterval);
      playSound.bgmInterval = null;
    }
  },
};
