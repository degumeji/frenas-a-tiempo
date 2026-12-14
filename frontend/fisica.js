// Copia en JavaScript de backend/fisica.py.
// Se usa SOLO si el servidor Python no responde (así la app nunca falla en la feria).
// TAREAS (Alvear): cuando backend/fisica.py pase las pruebas, completar aquí los MISMOS TODO 1, 2 y 3.
const Fisica = (() => {
  const DESACELERACION = { seca: 7, mojada: 4 };
  const DT = 0.05;
  function calcular(kmh, t = 1, via = "seca", obstaculo = null) {
    const a = DESACELERACION[via], v = kmh / 3.6;
    const d1 = v * t;
    const d2 = 0;            // TODO 1: d₂ = v² / (2·a)
    const total = d1 + d2;
    let tFin = t;            // TODO 2: tiempo de reacción + v / a
    let vImpacto = null;
    const choca = obstaculo != null && obstaculo < total;
    if (choca) {
      let vi;
      if (obstaculo <= d1) { vi = v; tFin = obstaculo / v; }
      else {
        // TODO 3: vi = Math.sqrt(Math.max(v*v − 2*a*(obstaculo − d1), 0));  tFin = t + (v − vi) / a;
        vi = v; tFin = t;
      }
      vImpacto = vi * 3.6;
    }
    const estado = (tt) => {
      if (tt <= t) return [v * tt, v];
      const tau = tt - t;
      return [d1 + v * tau - (a * tau * tau) / 2, v - a * tau];
    };
    const serie = [];
    for (let i = 0; i < Math.floor(tFin / DT) + 2; i++) {
      const tt = Math.min(i * DT, tFin), [x, vel] = estado(tt);
      serie.push({ t: tt, x, v: vel });
      if (tt === tFin) break;
    }
    return {
      via, a, v, d1, d2, total, obstaculo, choca, v_impacto_kmh: vImpacto,
      margen: obstaculo != null && !choca ? obstaculo - total : null,
      t_fin: tFin, dt: DT, serie,
    };
  }
  return { calcular };
})();
if (typeof module !== "undefined") module.exports = Fisica;
