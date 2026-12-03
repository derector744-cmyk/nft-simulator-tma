let ctx = null;
let spinTimer = 0;
let spinNodes = [];

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, duration, type = "sine", volume = 0.04, delay = 0) {
  const audio = getCtx();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(gain);
  gain.connect(audio.destination);
  const t = audio.currentTime + delay;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.start(t);
  osc.stop(t + duration + 0.03);
}

export const sound = {
  enabled: true,

  click() {
    if (!this.enabled) return;
    tone(880, 0.05, "triangle", 0.025);
  },

  tick() {
    if (!this.enabled) return;
    tone(1600, 0.035, "square", 0.012);
  },

  spin() {
    this.stopSpin();
    if (!this.enabled) return;
    const audio = getCtx();
    if (!audio) return;
    const now = audio.currentTime;

    // Low motor whirr that falls in pitch while the wheel slows down.
    const motor = audio.createOscillator();
    const motorGain = audio.createGain();
    motor.type = "triangle";
    motor.frequency.setValueAtTime(140, now);
    motor.frequency.exponentialRampToValueAtTime(52, now + 4.7);
    motorGain.gain.setValueAtTime(0.0001, now);
    motorGain.gain.linearRampToValueAtTime(0.016, now + 0.12);
    motorGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);
    motor.connect(motorGain);
    motorGain.connect(audio.destination);
    motor.start(now);
    motor.stop(now + 4.85);
    spinNodes = [motor];

    // Ticks start fast and stretch out as the rotor settles.
    const started = performance.now();
    let delay = 26;
    const tickStep = () => {
      if (!this.enabled || performance.now() - started > 4720) {
        spinTimer = 0;
        return;
      }
      tone(1050 + Math.random() * 520, 0.035, "square", 0.011);
      delay = Math.min(280, delay * 1.095);
      spinTimer = window.setTimeout(tickStep, delay);
    };
    tickStep();
  },

  stopSpin() {
    if (spinTimer) {
      window.clearTimeout(spinTimer);
      spinTimer = 0;
    }
    for (const node of spinNodes) {
      try {
        node.stop();
      } catch {
        /* already stopped */
      }
    }
    spinNodes = [];
  },

  win() {
    this.stopSpin();
    if (!this.enabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone(f, 0.22, "sine", 0.05, i * 0.09),
    );
    tone(1318.5, 0.4, "triangle", 0.03, 0.38);
  },

  lose() {
    this.stopSpin();
    if (!this.enabled) return;
    [246.94, 196.0, 146.83].forEach((f, i) =>
      tone(f, 0.26, "sawtooth", 0.035, i * 0.1),
    );
  },
};
