// Original sounds, synthesized live with WebAudio: no audio files, no
// network, just a few oscillators. A soft click, a warm chime for picking
// something up, a low rumble of thunder, and a bright swell when the lamp
// is lit.
export function createAudio() {
  let context = null;
  let enabled = true;

  function ensure() {
    if (!context) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(frequency, duration, type, gainValue, when = 0) {
    const ctx = ensure();
    if (!ctx || !enabled) return;
    const start = ctx.currentTime + when;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    click() {
      tone(660, 0.07, 'sine', 0.05);
    },
    pickup() {
      tone(523, 0.12, 'sine', 0.07);
      tone(784, 0.18, 'sine', 0.07, 0.08);
    },
    thunder() {
      tone(55, 1.2, 'sawtooth', 0.04);
      tone(41, 1.6, 'triangle', 0.05, 0.1);
    },
    lampLit() {
      tone(392, 0.5, 'sine', 0.08);
      tone(523, 0.5, 'sine', 0.08, 0.15);
      tone(659, 0.7, 'sine', 0.08, 0.3);
      tone(784, 1.0, 'sine', 0.07, 0.45);
    },
  };
}
