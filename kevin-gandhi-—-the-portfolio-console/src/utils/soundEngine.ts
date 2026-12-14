/**
 * Low-latency Web Audio API mechanical keyboard switch synthesizer.
 * Models a lubed tactile PBT mechanical keycap (press click + housing thock,
 * release top-out clack, subtle hover brush, and cascading wave arpeggio)
 * with zero external audio asset dependencies.
 */

class MechanicalSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private lastHoverAt = 0;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser autoplay policy until first user gesture
      });
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.12);
      const buf = this.ctx.createBuffer(1, length, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.025));
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  /**
   * Tactile mechanical switch press: crisp leaf click transient + warm PBT thock body.
   */
  public playKeyPress(keyIndex = 0, gainScale = 1): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    // Slight deterministic pitch spread across keys + tiny natural human variance
    const pitchFactor = 0.94 + ((keyIndex % 7) * 0.022) + (Math.random() - 0.5) * 0.03;

    // 1. Crisp switch-leaf click transient (bandpass noise burst ~3.2kHz)
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = this.noiseBuffer;

    const clickFilter = ctx.createBiquadFilter();
    clickFilter.type = 'bandpass';
    clickFilter.frequency.setValueAtTime(3200 * pitchFactor, now);
    clickFilter.Q.setValueAtTime(2.4, now);

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.001, now);
    clickGain.gain.exponentialRampToValueAtTime(0.28 * gainScale, now + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.026);

    clickSrc.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickSrc.start(now);
    clickSrc.stop(now + 0.03);

    // 2. Bottom-out polycarbonate/PBT housing thock (pitched sine punch 185Hz -> 58Hz)
    const thockOsc = ctx.createOscillator();
    thockOsc.type = 'triangle';
    thockOsc.frequency.setValueAtTime(195 * pitchFactor, now);
    thockOsc.frequency.exponentialRampToValueAtTime(58 * pitchFactor, now + 0.048);

    const thockFilter = ctx.createBiquadFilter();
    thockFilter.type = 'lowpass';
    thockFilter.frequency.setValueAtTime(620, now);

    const thockGain = ctx.createGain();
    thockGain.gain.setValueAtTime(0.001, now);
    thockGain.gain.exponentialRampToValueAtTime(0.32 * gainScale, now + 0.003);
    thockGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);

    thockOsc.connect(thockFilter);
    thockFilter.connect(thockGain);
    thockGain.connect(ctx.destination);
    thockOsc.start(now);
    thockOsc.stop(now + 0.072);

    // 3. Secondary subtle tactile bump snap at +7ms
    const snapOsc = ctx.createOscillator();
    snapOsc.type = 'sine';
    snapOsc.frequency.setValueAtTime(920 * pitchFactor, now + 0.006);
    snapOsc.frequency.exponentialRampToValueAtTime(280 * pitchFactor, now + 0.022);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.0008, now + 0.006);
    snapGain.gain.exponentialRampToValueAtTime(0.09 * gainScale, now + 0.009);
    snapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.026);

    snapOsc.connect(snapGain);
    snapGain.connect(ctx.destination);
    snapOsc.start(now + 0.006);
    snapOsc.stop(now + 0.03);
  }

  /**
   * Keycap upstroke top-out release clack: lighter, brighter, crisp rebound.
   */
  public playKeyRelease(keyIndex = 0, gainScale = 1): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const pitchFactor = 1.04 + ((keyIndex % 7) * 0.02) + (Math.random() - 0.5) * 0.03;

    const clackSrc = ctx.createBufferSource();
    clackSrc.buffer = this.noiseBuffer;

    const clackFilter = ctx.createBiquadFilter();
    clackFilter.type = 'bandpass';
    clackFilter.frequency.setValueAtTime(2400 * pitchFactor, now);
    clackFilter.Q.setValueAtTime(1.9, now);

    const clackGain = ctx.createGain();
    clackGain.gain.setValueAtTime(0.001, now);
    clackGain.gain.exponentialRampToValueAtTime(0.15 * gainScale, now + 0.002);
    clackGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);

    clackSrc.connect(clackFilter);
    clackFilter.connect(clackGain);
    clackGain.connect(ctx.destination);
    clackSrc.start(now);
    clackSrc.stop(now + 0.028);

    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(340 * pitchFactor, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(125 * pitchFactor, now + 0.03);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.11 * gainScale, now + 0.002);
    bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.04);
  }

  /**
   * Subtle damped tick when hovering onto a keycap (throttled to avoid chatter).
   */
  public playKeyHover(keyIndex = 0): void {
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 55) return;
    this.lastHoverAt = nowMs;
    this.playKeyRelease(keyIndex, 0.35);
  }

  /**
   * Crisp UI micro-click for primary links/buttons (anshgajera.dev-style tactile feel).
   */
  public playUiClick(): void {
    this.playKeyPress(3, 0.58);
  }
}

export const soundEngine = new MechanicalSoundEngine();
