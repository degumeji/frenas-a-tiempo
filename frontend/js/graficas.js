// Gráficas posición–tiempo y velocidad–tiempo.
function lienzo(canvas) {
  const r = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

function grafica(canvas, res, clave, tt, unidad, obs) {
  const { ctx, w, h } = lienzo(canvas);
  const m = { l: 50, r: 12, t: 10, b: 28 }, Wg = w - m.l - m.r, Hg = h - m.t - m.b;
  const val = (p) => (clave === "v" ? p.v * 3.6 : p.x);
  const tMax = Math.max(res.seca.t_fin, res.mojada.t_fin) || 1;
  const yMax = Math.max(...VIAS.flatMap((v) => res[v].serie.map(val)), obs && clave === "x" ? obs : 0) * 1.1 || 1;
  const X = (t) => m.l + (t / tMax) * Wg, Y = (y) => m.t + Hg - (y / yMax) * Hg;
  ctx.font = '8px "Press Start 2P"'; ctx.fillStyle = "#9a8fd6"; ctx.strokeStyle = "#2a2160"; ctx.lineWidth = 1;
  for (let k = 0; k <= 4; k++) {
    const y = (yMax / 4) * k;
    ctx.beginPath(); ctx.moveTo(m.l, Y(y)); ctx.lineTo(w - m.r, Y(y)); ctx.stroke();
    ctx.textAlign = "right"; ctx.fillText(fmt(y, 0), m.l - 6, Y(y) + 4);
  }
  ctx.textAlign = "center";
  for (let k = 0; k <= 4; k++) ctx.fillText(`${fmt((tMax / 4) * k)}s`, X((tMax / 4) * k), h - 8);
  ctx.save(); ctx.translate(10, m.t + Hg / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(unidad, 0, 0); ctx.restore();
  if (obs && clave === "x") {
    ctx.strokeStyle = "#ff7b1c"; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(m.l, Y(obs)); ctx.lineTo(w - m.r, Y(obs)); ctx.stroke(); ctx.setLineDash([]);
  }
  VIAS.forEach((via) => {
    const s = res[via].serie, linea = (hasta, alfa, grosor) => {
      ctx.strokeStyle = COLOR[via]; ctx.globalAlpha = alfa; ctx.lineWidth = grosor; ctx.beginPath();
      s.filter((p) => p.t <= hasta).forEach((p, i) => (i ? ctx.lineTo(X(p.t), Y(val(p))) : ctx.moveTo(X(p.t), Y(val(p)))));
      const e = estadoEn(res[via], Math.min(hasta, res[via].t_fin)); ctx.lineTo(X(e.t), Y(val(e))); ctx.stroke();
      ctx.globalAlpha = 1; return e;
    };
    linea(Infinity, 0.2, 2);
    const e = linea(tt, 1, 3);
    ctx.fillStyle = COLOR[via]; ctx.fillRect(X(e.t) - 4, Y(val(e)) - 4, 8, 8);
  });
}
