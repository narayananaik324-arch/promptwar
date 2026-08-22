/**
 * antiTheftSiren.ts
 *
 * Synthesizes a loud, oscillating campus emergency siren using the Web Audio API.
 * Operates without external audio files.
 */

let audioCtx: AudioContext | null = null;
let sirenOscillator: OscillatorNode | null = null;
let sirenGain: GainNode | null = null;
let sirenInterval: any = null;
let isPlaying = false;

export function startAntiTheftSiren(volume: number = 0.5): boolean {
  if (isPlaying) return true;
  if (typeof window === 'undefined') return false;

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return false;

    audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    sirenOscillator = audioCtx.createOscillator();
    sirenGain = audioCtx.createGain();

    sirenOscillator.type = 'sawtooth';
    sirenOscillator.frequency.setValueAtTime(750, audioCtx.currentTime);

    sirenGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    sirenGain.gain.exponentialRampToValueAtTime(volume, audioCtx.currentTime + 0.1);

    sirenOscillator.connect(sirenGain);
    sirenGain.connect(audioCtx.destination);

    sirenOscillator.start();
    isPlaying = true;

    // Siren frequency oscillation (700Hz <-> 1350Hz alternating every 350ms)
    let isHigh = false;
    sirenInterval = setInterval(() => {
      if (!audioCtx || !sirenOscillator) return;
      const targetFreq = isHigh ? 750 : 1350;
      isHigh = !isHigh;
      sirenOscillator.frequency.cancelScheduledValues(audioCtx.currentTime);
      sirenOscillator.frequency.linearRampToValueAtTime(targetFreq, audioCtx.currentTime + 0.3);
    }, 350);

    return true;
  } catch (err) {
    console.warn('[AntiTheftSiren] Audio initialization error:', err);
    return false;
  }
}

export function stopAntiTheftSiren(): void {
  if (!isPlaying) return;

  try {
    if (sirenInterval) {
      clearInterval(sirenInterval);
      sirenInterval = null;
    }

    if (sirenGain && audioCtx) {
      sirenGain.gain.cancelScheduledValues(audioCtx.currentTime);
      sirenGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
    }

    setTimeout(() => {
      if (sirenOscillator) {
        try {
          sirenOscillator.stop();
          sirenOscillator.disconnect();
        } catch {
          // ignore
        }
        sirenOscillator = null;
      }
      if (audioCtx) {
        try {
          audioCtx.close();
        } catch {
          // ignore
        }
        audioCtx = null;
      }
      isPlaying = false;
    }, 150);
  } catch (err) {
    console.warn('[AntiTheftSiren] Stop error:', err);
    isPlaying = false;
  }
}

export function isAntiTheftSirenPlaying(): boolean {
  return isPlaying;
}
