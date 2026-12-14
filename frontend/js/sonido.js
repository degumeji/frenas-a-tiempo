// Efectos de sonido estilo 8/16 bits generados con Web Audio (sin archivos de audio).
const Sonido = (() => {
  let ctx = null, activo = true, motor = null;
  function tono(f, dur, tipo = "square", vol = 0.07, fFin = f, cuando = 0) {
    if (!ctx || !activo) return;
    const t = ctx.currentTime + cuando, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(fFin, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  function ruido(dur, vol) {
    if (!ctx || !activo) return;
    const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = vol;
    s.connect(g).connect(ctx.destination); s.start();
  }
  const pararMotor = () => { if (motor) { motor.stop(); motor = null; } };
  return {
    iniciar() { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); },
    alternar() { activo = !activo; if (!activo) pararMotor(); return activo; },
    pip: (agudo) => tono(agudo ? 880 : 440, agudo ? 0.35 : 0.12),
    freno: () => { tono(1400, 0.45, "sawtooth", 0.025, 900); ruido(0.45, 0.05); },
    choque: () => { ruido(0.7, 0.35); tono(200, 0.6, "square", 0.12, 40); },
    victoria: () => [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.16, "square", 0.06, f, i * 0.12)),
    derrota: () => [392, 330, 262, 196].forEach((f, i) => tono(f, 0.24, "square", 0.06, f, i * 0.2)),
    motor(kmh) {
      if (!ctx || !activo) return;
      if (!motor) {
        motor = ctx.createOscillator(); const g = ctx.createGain(); g.gain.value = 0.02;
        motor.type = "sawtooth"; motor.connect(g).connect(ctx.destination); motor.start();
      }
      motor.frequency.setTargetAtTime(35 + kmh * 0.9, ctx.currentTime, 0.05);
    },
    pararMotor,
  };
})();
