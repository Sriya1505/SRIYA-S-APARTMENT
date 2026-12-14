import { AmbientTrack } from '../types/workspace';

/**
 * Pure Web Audio API pastel lo-fi soundtrack + subtle tactile game SFX
 * (soft footsteps, door handle click, wooden door open/close, interact chime).
 * Never autoplays — only unlocks AudioContext after user interaction.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private timerId: number | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private isPlaying = false;
  private currentTrack: AmbientTrack['id'] = 'lofi';
  private volume = 0.35;
  private step = 0;
  private lastFootstepTime = 0;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.45;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // ignore autoplay block before gesture
      });
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delay = 0,
    useSfxBus = false
  ) {
    if (!this.ctx) return;
    const bus = useSfxBus ? this.sfxGain : this.masterGain;
    if (!bus) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private startSoftNoise(level: number) {
    if (!this.ctx || !this.masterGain) return;
    this.stopNoise();

    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    filter.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.value = level;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();

    this.noiseNode = noise;
    this.noiseGain = gain;
  }

  private stopNoise() {
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
        this.noiseNode.disconnect();
      } catch {
        // ignore if already stopped
      }
      this.noiseNode = null;
    }
    if (this.noiseGain) {
      this.noiseGain.disconnect();
      this.noiseGain = null;
    }
  }

  private scheduleTick() {
    if (!this.isPlaying) return;

    if (this.currentTrack === 'lofi') {
      const chords = [
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 196.0, 246.94, 293.66],
        [146.83, 174.61, 220.0, 261.63],
        [130.81, 164.81, 196.0, 246.94],
      ];
      const chord = chords[this.step % chords.length];
      chord.forEach((note, idx) => {
        this.playTone(note, 2.2, 'triangle', 0.055, idx * 0.05);
      });
      const melody = [523.25, 587.33, 659.25, 783.99, 659.25, 523.25];
      this.playTone(melody[this.step % melody.length], 1.1, 'sine', 0.04, 0.9);
      this.step++;
      this.timerId = window.setTimeout(() => this.scheduleTick(), 2400);
    } else if (this.currentTrack === 'chimes') {
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 783.99, 659.25];
      const note = notes[this.step % notes.length];
      this.playTone(note, 1.4, 'sine', 0.06, 0);
      if (this.step % 2 === 0) {
        this.playTone(note / 2, 1.8, 'triangle', 0.035, 0.12);
      }
      this.step++;
      this.timerId = window.setTimeout(() => this.scheduleTick(), 720);
    } else {
      const pads = [
        [220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66],
        [174.61, 220.0, 261.63],
      ];
      const pad = pads[this.step % pads.length];
      pad.forEach((f) => this.playTone(f, 3.8, 'sine', 0.04, 0));
      this.step++;
      this.timerId = window.setTimeout(() => this.scheduleTick(), 3600);
    }
  }

  public start(track?: AmbientTrack['id']) {
    if (track) this.currentTrack = track;
    this.ensureContext();
    this.stopInternalTimers();
    this.isPlaying = true;
    this.step = 0;

    if (this.currentTrack === 'rain') {
      this.startSoftNoise(0.11);
    } else if (this.currentTrack === 'lofi') {
      this.startSoftNoise(0.025);
    } else {
      this.stopNoise();
    }

    this.scheduleTick();
  }

  private stopInternalTimers() {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public stop() {
    this.isPlaying = false;
    this.stopInternalTimers();
    this.stopNoise();
  }

  public setTrack(track: AmbientTrack['id']) {
    this.currentTrack = track;
    if (this.isPlaying) {
      this.start(track);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  // ==================== TACTILE GAME SFX ====================
  public playKeyClick() {
    this.ensureContext();
    this.playTone(620 + Math.random() * 140, 0.045, 'square', 0.018, 0, true);
  }

  public playFootstep(sprinting = false) {
    const nowMs = performance.now();
    const minInterval = sprinting ? 210 : 300;
    if (nowMs - this.lastFootstepTime < minInterval) return;
    this.lastFootstepTime = nowMs;

    this.ensureContext();
    const baseFreq = 165 + Math.random() * 45;
    this.playTone(baseFreq, 0.065, 'triangle', 0.045, 0, true);
  }

  public playDoorOpen() {
    this.ensureContext();
    // Subtle handle latch click + soft ascending wooden swing tone
    this.playTone(340, 0.06, 'square', 0.03, 0, true);
    this.playTone(240, 0.16, 'triangle', 0.06, 0.06, true);
    this.playTone(320, 0.18, 'sine', 0.05, 0.14, true);
  }

  public playDoorClose() {
    this.ensureContext();
    this.playTone(260, 0.11, 'triangle', 0.045, 0, true);
    this.playTone(170, 0.08, 'square', 0.025, 0.08, true);
  }

  public playLockedDoor() {
    this.ensureContext();
    this.playTone(190, 0.07, 'square', 0.04, 0, true);
    this.playTone(155, 0.09, 'square', 0.04, 0.09, true);
  }

  public playInteractChime() {
    this.ensureContext();
    this.playTone(587.33, 0.11, 'sine', 0.045, 0, true);
    this.playTone(880.0, 0.14, 'sine', 0.04, 0.07, true);
  }
}

export const ambientAudio = new AmbientAudioEngine();
