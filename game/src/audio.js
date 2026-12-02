// Synthesized sound: one file, one job — every effect is a WebAudio
// oscillator or filtered noise, no audio files, no network.
export function createAudio() {
  let ctx = null;
  let master = null;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.25;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type = 'sine', vol = 0.5, slideTo = null) {
    if (!ensure() || !ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, vol = 0.3, freq = 1200) {
    if (!ensure() || !ctx) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t);
  }

  return {
    resume() { if (ensure() && ctx.state === 'suspended') ctx.resume(); },
    plant() { tone(180, 0.12, 'triangle', 0.5, 90); noise(0.08, 0.15, 800); },
    water() { noise(0.35, 0.25, 900); tone(320, 0.2, 'sine', 0.12, 240); },
    harvest() { tone(523, 0.12, 'sine', 0.4); setTimeout(() => tone(659, 0.12, 'sine', 0.4), 70); setTimeout(() => tone(784, 0.2, 'sine', 0.4), 140); },
    sell() { tone(880, 0.1, 'square', 0.18); setTimeout(() => tone(1174, 0.16, 'square', 0.18), 80); },
    day() { tone(392, 0.25, 'sine', 0.35); setTimeout(() => tone(523, 0.3, 'sine', 0.35), 180); },
    season() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sine', 0.35), i * 120)); },
    over() { [784, 659, 523, 392].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.35), i * 160)); },
    dry() { tone(140, 0.15, 'sawtooth', 0.2, 90); },
    refill() { noise(0.4, 0.2, 1400); tone(440, 0.2, 'sine', 0.2, 660); },
  };
}
