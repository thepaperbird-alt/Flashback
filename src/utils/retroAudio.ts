/**
 * Synthesized analog CRT audio effects via Web Audio API.
 * Requires zero external audio files.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Autoplay policies may keep context suspended until user gesture
    });
  }
  return sharedCtx;
}

export function unlockRetroAudio(): void {
  getAudioContext();
}

/**
 * Plays a mechanical tuner click/pop followed by an analog static snow burst.
 */
export function playChannelStatic(
  durationMs = 800,
  volumePercent = 60,
  isMuted = false
): void {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const durationSec = Math.max(0.18, durationMs / 1000);
  const gainScale = Math.min(1, Math.max(0.08, volumePercent / 100)) * 0.22;

  // 1. White noise static buffer
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.floor(sampleRate * durationSec);
  const noiseBuffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    // Slightly cracked analog snow texture with occasional pops
    const pop = Math.random() > 0.996 ? (Math.random() * 2 - 1) * 1.8 : 1;
    data[i] = (Math.random() * 2 - 1) * pop * 0.65;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;

  // Bandpass filter emulating TV RF tuner static through a small speaker
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(1650, now);
  bandpass.frequency.exponentialRampToValueAtTime(1100, now + durationSec);
  bandpass.Q.value = 0.7;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, now);
  noiseGain.gain.linearRampToValueAtTime(gainScale, now + 0.02);
  noiseGain.gain.setValueAtTime(gainScale * 0.92, now + durationSec * 0.65);
  noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

  noiseSource.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noiseSource.start(now);
  noiseSource.stop(now + durationSec + 0.02);

  // 2. Sharp mechanical click/pop transient on channel switch
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'triangle';
  clickOsc.frequency.setValueAtTime(240, now);
  clickOsc.frequency.exponentialRampToValueAtTime(52, now + 0.042);

  clickGain.gain.setValueAtTime(gainScale * 0.85, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

  clickOsc.connect(clickGain);
  clickGain.connect(ctx.destination);
  clickOsc.start(now);
  clickOsc.stop(now + 0.055);
}

/**
 * Plays a realistic CRT relay switch click & subtle tube power-up/down sweep.
 */
export function playPowerClick(
  turningOn: boolean,
  volumePercent = 60,
  isMuted = false
): void {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const gainScale = Math.min(1, Math.max(0.12, volumePercent / 100)) * 0.28;

  // Relay clunk
  const relayOsc = ctx.createOscillator();
  const relayGain = ctx.createGain();
  relayOsc.type = 'square';
  relayOsc.frequency.setValueAtTime(turningOn ? 145 : 110, now);
  relayOsc.frequency.exponentialRampToValueAtTime(turningOn ? 48 : 34, now + 0.055);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 600;

  relayGain.gain.setValueAtTime(gainScale, now);
  relayGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

  relayOsc.connect(lowpass);
  lowpass.connect(relayGain);
  relayGain.connect(ctx.destination);
  relayOsc.start(now);
  relayOsc.stop(now + 0.07);

  // Subtle CRT degauss / flyback sweep
  const sweepOsc = ctx.createOscillator();
  const sweepGain = ctx.createGain();
  sweepOsc.type = 'sine';
  if (turningOn) {
    sweepOsc.frequency.setValueAtTime(95, now + 0.02);
    sweepOsc.frequency.exponentialRampToValueAtTime(420, now + 0.22);
    sweepOsc.frequency.exponentialRampToValueAtTime(160, now + 0.36);
    sweepGain.gain.setValueAtTime(0.001, now + 0.02);
    sweepGain.gain.linearRampToValueAtTime(gainScale * 0.22, now + 0.08);
    sweepGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.42);
    sweepOsc.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweepOsc.start(now + 0.02);
    sweepOsc.stop(now + 0.44);
  } else {
    sweepOsc.frequency.setValueAtTime(185, now + 0.01);
    sweepOsc.frequency.exponentialRampToValueAtTime(46, now + 0.34);
    sweepGain.gain.setValueAtTime(gainScale * 0.32, now + 0.01);
    sweepGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.38);
    sweepOsc.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweepOsc.start(now + 0.01);
    sweepOsc.stop(now + 0.4);
  }
}

/**
 * Plays a tiny damped rubber button click for remote interactions (volume/mute/fx).
 */
export function playRemoteClick(): void {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.018);

  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.025);
}

/**
 * Plays a heavy metallic toggle/detent clunk for the US / IN rotary lever switch.
 */
export function playLeverSwitch(volumePercent = 60, isMuted = false): void {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const gainScale = Math.min(1, Math.max(0.14, volumePercent / 100)) * 0.28;

  // Low metallic body clunk
  const bodyOsc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'triangle';
  bodyOsc.frequency.setValueAtTime(195, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(58, now + 0.075);

  bodyGain.gain.setValueAtTime(gainScale, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

  bodyOsc.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.09);

  // Crisp steel detent snap
  const snapOsc = ctx.createOscillator();
  const snapGain = ctx.createGain();
  snapOsc.type = 'square';
  snapOsc.frequency.setValueAtTime(920, now + 0.015);
  snapOsc.frequency.exponentialRampToValueAtTime(240, now + 0.045);

  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 500;

  snapGain.gain.setValueAtTime(gainScale * 0.38, now + 0.015);
  snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  snapOsc.connect(highpass);
  highpass.connect(snapGain);
  snapGain.connect(ctx.destination);
  snapOsc.start(now + 0.015);
  snapOsc.stop(now + 0.055);
}
