// Synthesised sound for BLOOMHUNT: no audio files, only WebAudio oscillators.
// The context is created on the first user gesture, as browsers require.

export class BloomAudio {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  wake() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.context = new AudioCtor();
    this.master = this.context.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.context.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(frequency, start, duration, type = 'sine', volume = 0.22) {
    if (!this.context || this.muted) return;
    const at = this.context.currentTime + start;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, at);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(gain).connect(this.master);
    oscillator.start(at);
    oscillator.stop(at + duration + 0.05);
  }

  // A found difference blooms: a rising pentatonic chime that climbs with
  // the player's streak, so a run of finds literally sounds higher.
  found(streak) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const base = scale[Math.min(streak, scale.length - 1)];
    this.tone(base, 0, 0.34, 'sine', 0.26);
    this.tone(base * 1.5, 0.07, 0.3, 'triangle', 0.18);
    this.tone(base * 2, 0.14, 0.36, 'sine', 0.12);
  }

  wrong() {
    this.tone(196, 0, 0.22, 'triangle', 0.2);
    this.tone(155.56, 0.08, 0.28, 'triangle', 0.18);
  }

  hint() {
    this.tone(880, 0, 0.4, 'sine', 0.14);
    this.tone(1174.66, 0.12, 0.45, 'sine', 0.12);
  }

  tick() {
    this.tone(1567.98, 0, 0.07, 'square', 0.05);
  }

  sceneComplete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((note, i) => {
      this.tone(note, i * 0.11, 0.55, 'triangle', 0.22);
    });
  }

  campaignComplete() {
    [392, 523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1567.98]
      .forEach((note, i) => this.tone(note, i * 0.14, 0.7, 'triangle', 0.22));
  }

  timeUp() {
    [440, 349.23, 293.66].forEach((note, i) => {
      this.tone(note, i * 0.18, 0.5, 'triangle', 0.2);
    });
  }
}
