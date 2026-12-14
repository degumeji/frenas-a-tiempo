// HUD (fase y barra de velocidad) y consola con el cálculo en vivo.
function hud(r, tt) {
  const e = estadoEn(r, tt), tr = tReaccion(r), fin = tt >= r.t_fin;
  const fase = fin ? (r.choca ? "CHOQUE" : "DETENIDO") : tt < tr ? "REACCION" : "FRENANDO";
  const el = $(`#fase-${r.via}`); el.textContent = fase;
  el.className = "hud-fase" + (fin ? (r.choca ? " choque" : " ok") : "");
  $(`#barra-${r.via}`).style.width = `${(e.v / r.v) * 100}%`;
  $(`#vel-${r.via}`).textContent = `${fmt(e.v * 3.6, 0)} km/h`;

  const N = (n, d = 2) => `<span class="num">${fmt(n, d)}</span>`, v0 = r.v, a = r.a;
  let txt = `t = ${N(Math.min(tt, r.t_fin))} s   a = ${a} m/s²\nv₀ = ${fmt(v0 * 3.6, 0)} ÷ 3,6 = ${N(v0)} m/s\n`;
  if (!fin && tt < tr) {
    txt += `<span class="fase">▶ FASE 1: REACCIÓN (MRU)</span>\n  el pie todavía no frena\n` +
      `x = v₀·t = ${N(v0)} × ${N(tt)}\n  = <span class="val">${fmt(e.x)} m</span>`;
  } else if (!fin) {
    const tau = tt - tr;
    txt += `<span class="fase">▶ FASE 2: FRENANDO (MRUV)</span>\nτ = t − t_r = ${N(tau)} s\n` +
      `v = v₀ − a·τ = ${N(v0)} − ${a}×${N(tau)}\n  = <span class="val">${fmt(e.v, 2)} m/s</span> (${fmt(e.v * 3.6, 0)} km/h)\n` +
      `x = d₁ + v₀·τ − ½·a·τ²\n  = ${fmt(r.d1)} + ${N(v0)}×${N(tau)} − ½×${a}×${N(tau)}²\n  = <span class="val">${fmt(e.x)} m</span>`;
  } else if (r.choca) {
    txt += `<span class="mal">✖ CHOQUE en x = ${fmt(r.obstaculo, 0)} m</span>\n` + (r.obstaculo <= r.d1
      ? `¡ni siquiera alcanzó a frenar!\nv = v₀ = <span class="val">${fmt(r.v_impacto_kmh, 0)} km/h</span>`
      : `v = √(v₀² − 2a(x − d₁))\n  = √(${N(v0)}² − 2×${a}×(${fmt(r.obstaculo, 0)} − ${fmt(r.d1)}))\n` +
        `  = <span class="val">${fmt(r.v_impacto_kmh / 3.6, 2)} m/s = ${fmt(r.v_impacto_kmh, 0)} km/h</span>`);
  } else {
    txt += `<span class="fase">■ DETENIDO</span>\nd₁ = v₀·t_r = ${N(v0)} × ${N(tr)} = ${fmt(r.d1)} m\n` +
      `d₂ = v₀²/(2a) = ${N(v0)}²/(2×${a}) = ${fmt(r.d2)} m\nd  = d₁ + d₂ = <span class="val">${fmt(r.total)} m</span>`;
  }
  $(`#calc-${r.via}`).innerHTML = txt;
}
