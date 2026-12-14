import { EmotionKey } from '../types/game';

/**
 * Cheerful, light-hearted Web Audio API music & SFX synthesizer
 * plus clear English Web Speech pronunciation for vocabulary learning.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private isMusicPlaying = false;
  private musicEnabled = true;
  private sfxEnabled = true;
  private voiceEnabled = true;

  // Pleasant C-major pentatonic marimba/kalimba melody (Hz)
  // Progression: C5-E5-G5-E5 | G4-B4-D5-B4 | A4-C5-E5-C5 | F4-A4-C5-G5
  private readonly melodyNotes: number[] = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 659.25, 523.25, 392.0,
    440.0, 523.25, 659.25, 523.25,
    349.23, 440.0, 523.25, 587.33,
    523.25, 659.25, 783.99, 880.0,
    783.99, 659.25, 587.33, 523.25,
    440.0, 523.25, 659.25, 587.33,
    523.25, 392.0, 440.0, 523.25,
  ];

  // Warm soft bass accompaniment every 4 steps
  private readonly bassNotes: number[] = [
    130.81, // C3
    196.0,  // G3
    220.0,  // A3
    174.61, // F3
    130.81, // C3
    196.0,  // G3
    174.61, // F3
    196.0,  // G3
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setPreferences(prefs: { music?: boolean; sfx?: boolean; voice?: boolean }) {
    if (typeof prefs.music === 'boolean') {
      this.musicEnabled = prefs.music;
      if (!this.musicEnabled) {
        this.stopBackgroundMusic();
      }
    }
    if (typeof prefs.sfx === 'boolean') {
      this.sfxEnabled = prefs.sfx;
    }
    if (typeof prefs.voice === 'boolean') {
      this.voiceEnabled = prefs.voice;
    }
  }

  public startBackgroundMusic() {
    if (!this.musicEnabled || this.isMusicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isMusicPlaying = true;
    const intervalMs = 290; // ~103 BPM eighth-note groove

    const tick = () => {
      if (!this.isMusicPlaying || !this.musicEnabled) return;
      const activeCtx = this.ensureContext();
      if (!activeCtx) return;

      const now = activeCtx.currentTime;
      const freq = this.melodyNotes[this.stepIndex % this.melodyNotes.length];

      // Soft marimba-like tone
      this.playTone(activeCtx, freq, now, 0.24, 'sine', 0.055);
      // Subtle harmonic shimmer
      this.playTone(activeCtx, freq * 2, now, 0.12, 'triangle', 0.012);

      // Warm bass note on beat 1 of each 4-note bar
      if (this.stepIndex % 4 === 0) {
        const barIdx = Math.floor(this.stepIndex / 4) % this.bassNotes.length;
        this.playTone(activeCtx, this.bassNotes[barIdx], now, 0.55, 'triangle', 0.045);
      }

      this.stepIndex = (this.stepIndex + 1) % this.melodyNotes.length;
    };

    tick();
    this.musicTimer = window.setInterval(tick, intervalMs);
  }

  public stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playCatchPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playCorrectDrop(plateCompleted: boolean) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = plateCompleted ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880.0];
    notes.forEach((n, idx) => {
      this.playTone(ctx, n, now + idx * 0.065, 0.22, 'triangle', 0.11);
    });
  }

  public playGentleOops() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playVictoryFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const fanfare = [
      { f: 523.25, t: 0, d: 0.16 },
      { f: 659.25, t: 0.12, d: 0.16 },
      { f: 783.99, t: 0.24, d: 0.16 },
      { f: 1046.5, t: 0.38, d: 0.45 },
      { f: 783.99, t: 0.56, d: 0.15 },
      { f: 1046.5, t: 0.72, d: 0.55 },
    ];
    fanfare.forEach((n) => {
      this.playTone(ctx, n.f, now + n.t, n.d, 'triangle', 0.13);
    });
  }

  public speakWord(text: EmotionKey | string, rate = 0.9) {
    if (!this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = rate;
      utterance.pitch = 1.08;
      utterance.volume = 1;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.startsWith('en-US') && /Google|Samantha|Natural|Jenny|Aria/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) {
        utterance.voice = preferred;
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis gracefully skipped if blocked
    }
  }
}

export const soundEngine = new SoundEngine();
