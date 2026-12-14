// TAREAS (Toledo): completar los TODO 4, 5 y 6 de este archivo.
// Vista: lee el formulario, pide los cálculos (backend Python o fisica.js) y los anima estilo videojuego retro.
const $ = (s) => document.querySelector(s);
const VIAS = ["seca", "mojada"];
const COLOR = { seca: "#3ce37a", mojada: "#4aa8ff" };
const fmt = (n, d = 1) => n.toLocaleString("es-EC", { minimumFractionDigits: d, maximumFractionDigits: d });
const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FIJO = new URLSearchParams(location.search).get("t");  // ?t=2 congela el instante 2 s (para capturas)
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
let animacion = null;

// ---------- Datos ----------
function leerFormulario() {
  const kmh = Number($("#kmh").value);
  const t = $("#t").value === "" ? 1 : Number($("#t").value);
  const obs = $("#obs").value === "" ? null : Number($("#obs").value);
  if (!(kmh >= 1 && kmh <= 200)) return "Ingrese una velocidad entre 1 y 200 km/h";
  // TODO 4: validar también el tiempo de reacción (0,1 a 3 s) y el obstáculo (1 a 500 m, o vacío).
  //         Usen como modelo la línea de la velocidad. Mensajes sugeridos:
  //         "El tiempo de reacción debe estar entre 0,1 y 3 s"  ·  "El obstáculo debe estar entre 1 y 500 m"
  return { kmh, t, obs };
}

async function pedirCalculo(p, via) {
  if (API_URL) {
    try {
      const q = new URLSearchParams({ kmh: p.kmh, t: p.t, via });
      if (p.obs !== null) q.set("obstaculo", p.obs);
      const r = await fetch(`${API_URL}/api/frenado?${q}`, { signal: AbortSignal.timeout(8000) });
      if (r.ok) return { ...(await r.json()), origen: "servidor" };
    } catch (e) { /* servidor dormido o sin internet → cálculo local */ }
  }
  return { ...Fisica.calcular(p.kmh, p.t, via, p.obs), origen: "local" };
}

// Estado (x, v) en el instante tt, interpolando la serie que mandó el cálculo
function estadoEn(r, tt) {
  const s = r.serie;
  if (tt <= 0 || s.length < 2) return s[0];
  if (tt >= r.t_fin) return s[s.length - 1];
  const i = Math.min(Math.floor(tt / r.dt), s.length - 2), a = s[i], b = s[i + 1];
  const k = b.t > a.t ? (tt - a.t) / (b.t - a.t) : 0;
  return { t: tt, x: a.x + (b.x - a.x) * k, v: a.v + (b.v - a.v) * k };
}
const tReaccion = (r) => r.d1 / r.v;

// ---------- Pista pixel art (se dibuja a 400×180 y el CSS la agranda sin suavizar) ----------
const W = 400, H = 180, cv = $("#pista"), g = cv.getContext("2d");
cv.width = W; cv.height = H;
const CARRIL = { seca: 86, mojada: 138 };  // altura de cada carril
const AUTO = [                              // sprite 22×9 (K borde, B carrocería, C vidrio, R freno, Y faro, W llanta)
  "......KKKKKKKK........",
  ".....KCCCKCCCCK.......",
  "....KCCCCKCCCCCK......",
  ".KKKBBBBBBBBBBBBKKK...",
  "KRBBBBBBBBBBBBBBBBBBYK",
  "KBBBBBBBBBBBBBBBBBBBBK",
  "KBBKKKBBBBBBBBBKKKBBBK",
  ".KKKWKKKKKKKKKKKWKKKK.",
  "...KKK.........KKK....",
];
const fondo = (() => {                       // cielo, estrellas y ciudad: se dibujan una sola vez
  const c = document.createElement("canvas"); c.width = W * 2; c.height = 60;
  const f = c.getContext("2d"); let semilla = 7;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  ["#140a3a", "#1d0f4d", "#2a1466", "#3b1a7a"].forEach((col, i) => { f.fillStyle = col; f.fillRect(0, i * 15, W * 2, 15); });
  f.fillStyle = "#fff"; for (let i = 0; i < 70; i++) f.fillRect(Math.floor(azar() * W * 2), Math.floor(azar() * 34), 1, 1);
  for (let x = 0; x < W * 2;) {
    const w = 10 + Math.floor(azar() * 18), h = 14 + Math.floor(azar() * 32);
    f.fillStyle = azar() < 0.5 ? "#120830" : "#1a0c40"; f.fillRect(x, 60 - h, w, h);
    f.fillStyle = "#ffd23f";
    for (let yy = 62 - h; yy < 58; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (azar() < 0.3) f.fillRect(xx, yy, 1, 2);
    x += w + 1;
  }
  return c;
})();

function sprite(x, y, color, frenando, giro) {
  AUTO.forEach((fila, j) => [...fila].forEach((c, i) => {
    if (c === ".") return;
    g.fillStyle = { K: "#0b0614", B: color, C: "#9ff3ff", R: frenando ? "#ff2a2a" : "#6b1020", Y: "#fff3a0",
      W: giro ? "#0b0614" : "#c9c4e0" }[c];
    g.fillRect(x + i, y + j, 1, 1);
  }));
  if (frenando) { g.fillStyle = "rgba(255,42,42,.5)"; g.fillRect(x - 2, y + 3, 2, 3); }
}

function dibujarPista(res, obs, tt) {
  const largo = Math.max(res.mojada.total, res.seca.total, obs || 0) * 1.08 + 4;
  const x0 = 26, esc = (W - x0 - 10) / largo, px = (m) => Math.round(x0 + m * esc);
  const chocados = VIAS.map((v) => res[v]).filter((r) => r.choca && tt >= r.t_fin);
  const sacudida = !QUIETO && chocados.some((r) => tt - r.t_fin < 0.4) ? Math.round(Math.sin(tt * 90) * 2) : 0;

  g.setTransform(1, 0, 0, 1, sacudida, 0);
  g.drawImage(fondo, -Math.floor(tt * 6) % W, 0);                         // ciudad que se desplaza lento
  VIAS.forEach((via) => {
    const r = res[via], y = CARRIL[via], e = estadoEn(r, tt);
    g.fillStyle = "#2b2840"; g.fillRect(0, y - 26, W, 46);                 // asfalto
    for (let x = 0; x < W; x += 8) {                                       // bordillos de carrera
      g.fillStyle = (x / 8) % 2 ? "#f2f2f2" : "#e23c4a"; g.fillRect(x, y - 26, 8, 3); g.fillRect(x, y + 17, 8, 3);
    }
    g.fillStyle = "#8a86a8"; for (let x = 0; x < W; x += 14) g.fillRect(x, y - 4, 7, 1);
    for (let k = 0; k < 16; k++) {                                         // línea de salida a cuadros
      g.fillStyle = (k + (k >> 3)) % 2 ? "#fff" : "#000"; g.fillRect(px(0) + (k >> 3) * 2, y - 23 + (k % 8) * 5, 2, 5);
    }
    if (via === "mojada") {                                                // lluvia y charcos
      g.fillStyle = "rgba(127,182,255,.55)";
      for (let k = 0; k < 60; k++) g.fillRect((k * 37 + Math.floor(tt * 30)) % W, y - 23 + (k * 53 + Math.floor(tt * 140)) % 40, 1, 3);
      g.fillStyle = "#3a4a7a"; for (let k = 0; k < 9; k++) g.fillRect((k * 47) % W, y + 12, 6, 1);
    }
    g.fillStyle = "rgba(255,210,63,.35)"; g.fillRect(px(0), y + 6, px(Math.min(e.x, r.d1)) - px(0), 6);   // zona de reacción
    if (e.x > r.d1) {
      g.fillStyle = "rgba(255,59,92,.4)"; g.fillRect(px(r.d1), y + 6, px(e.x) - px(r.d1), 6);              // zona de frenado
      g.fillStyle = "#0b0614"; g.fillRect(px(r.d1), y + 8, Math.max(0, px(e.x) - px(r.d1) - 16), 1);        // derrape
    }
    if (obs) {                                                             // obstáculo con luz intermitente
      for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#f2f2f2" : "#ff7b1c"; g.fillRect(px(obs), y - 14 + k * 4, 5, 4); }
      g.fillStyle = Math.floor(tt * 4) % 2 ? "#ffd23f" : "#6b5a10"; g.fillRect(px(obs) + 1, y - 17, 3, 3);
    }
    const frenando = tt > tReaccion(r) && e.v > 0.01;
    if (frenando) for (let k = 0; k < 4; k++) {                            // humo de las llantas
      const edad = (tt * 5 + k / 4) % 1, s = 2 + Math.round(edad * 3);
      g.fillStyle = `rgba(210,205,230,${(1 - edad) * 0.7})`; g.fillRect(px(e.x) - 24 - edad * 10, y + 2 - edad * 8, s, s);
    }
    sprite(px(e.x) - 22, y - 5, COLOR[via], frenando, Math.floor(e.x * 1.5) % 2);
    g.font = '8px "Press Start 2P"'; g.fillStyle = COLOR[via]; g.fillText(via === "seca" ? "P1 SECA" : "P2 MOJADA", 4, y - 14);
  });
  chocados.forEach((r) => {                                                // explosión pixelada
    const edad = tt - r.t_fin, cx = px(estadoEn(r, r.t_fin).x), cy = CARRIL[r.via];
    for (let k = 0; k < 18; k++) {
      const ang = (k / 18) * 6.283, d = (18 + (k * 7) % 14) * Math.min(edad, 1.2);
      g.fillStyle = edad < 0.25 ? "#fff3a0" : edad < 0.6 ? "#ff9a1c" : `rgba(255,59,92,${Math.max(0, 1.3 - edad)})`;
      g.fillRect(Math.round(cx + Math.cos(ang) * d), Math.round(cy + Math.sin(ang) * d * 0.6), 2, 2);
    }
  });
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#05030f"; g.fillRect(0, 160, W, 20);                      // regla en metros
  g.fillStyle = "#9a8fd6"; g.font = '8px "Press Start 2P"';
  const paso = [5, 10, 20, 25, 50, 100, 200].find((p) => p * esc >= 40) || 200;
  for (let m = 0; m <= largo; m += paso) { g.fillRect(px(m), 160, 1, 4); g.fillText(`${m}m`, px(m) - 6, 176); }
}

// ---------- HUD y cálculo en vivo ----------
function hud(r, tt) {
  const e = estadoEn(r, tt), tr = tReaccion(r), fin = tt >= r.t_fin;
  const fase = fin ? (r.choca ? "CHOQUE" : "DETENIDO") : tt < tr ? "REACCION" : "FRENANDO";
  const el = $(`#fase-${r.via}`); el.textContent = fase;
  el.className = "hud-fase" + (fin ? (r.choca ? " choque" : " ok") : "");
  $(`#barra-${r.via}`).style.width = `${(e.v / r.v) * 100}%`;
  $(`#vel-${r.via}`).textContent = `${fmt(e.v * 3.6, 0)} km/h`;

  const N = (n, d = 2) => `<span class="num">${fmt(n, d)}</span>`, v0 = r.v, a = r.a;
  let txt = `t = ${N(Math.min(tt, r.t_fin))} s   a = ${a} m/s²\nv₀ = ${fmt(v0 * 3.6, 0)} ÷ 3,6 = ${N(v0)} m/s\n\n`;
  if (!fin && tt < tr) {
    txt += `<span class="fase">▶ FASE 1: REACCIÓN (MRU)</span>\n  el pie todavía no frena\n` +
      `x = v₀·t = ${N(v0)} × ${N(tt)}\n  = <span class="res">${fmt(e.x)} m</span>`;
  } else if (!fin) {
    const tau = tt - tr;
    txt += `<span class="fase">▶ FASE 2: FRENANDO (MRUV)</span>\nτ = t − t_r = ${N(tau)} s\n` +
      `v = v₀ − a·τ = ${N(v0)} − ${a}×${N(tau)}\n  = <span class="res">${fmt(e.v, 2)} m/s</span> (${fmt(e.v * 3.6, 0)} km/h)\n` +
      `x = d₁ + v₀·τ − ½·a·τ²\n  = ${fmt(r.d1)} + ${N(v0)}×${N(tau)} − ½×${a}×${N(tau)}²\n  = <span class="res">${fmt(e.x)} m</span>`;
  } else if (r.choca) {
    txt += `<span class="mal">✖ CHOQUE en x = ${fmt(r.obstaculo, 0)} m</span>\n` + (r.obstaculo <= r.d1
      ? `¡ni siquiera alcanzó a frenar!\nv = v₀ = <span class="res">${fmt(r.v_impacto_kmh, 0)} km/h</span>`
      : `v = √(v₀² − 2a(x − d₁))\n  = √(${N(v0)}² − 2×${a}×(${fmt(r.obstaculo, 0)} − ${fmt(r.d1)}))\n` +
        `  = <span class="res">${fmt(r.v_impacto_kmh / 3.6, 2)} m/s = ${fmt(r.v_impacto_kmh, 0)} km/h</span>`);
  } else {
    txt += `<span class="fase">■ DETENIDO</span>\nd₁ = v₀·t_r = ${N(v0)} × ${N(tr)} = ${fmt(r.d1)} m\n` +
      `d₂ = v₀²/(2a) = ${N(v0)}²/(2×${a}) = ${fmt(r.d2)} m\nd  = d₁ + d₂ = <span class="res">${fmt(r.total)} m</span>`;
  }
  $(`#calc-${r.via}`).innerHTML = txt;
}

// ---------- Gráficas x–t y v–t ----------
function lienzo(canvas) {
  const r = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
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

// ---------- Resultados ----------
function tarjeta(r) {
  const nombre = r.via === "seca" ? "P1 · VIA SECA" : "P2 · VIA MOJADA";
  let veredicto = `<p class="veredicto ok">Distancia para detenerse: ${fmt(r.total)} m</p>`;
  // TODO 6: si hay obstáculo (r.obstaculo != null), cambiar el veredicto:
  //   - si r.choca:  <p class="veredicto mal">💥 Choca a ___ km/h</p>         (usar r.v_impacto_kmh)
  //   - si no:       <p class="veredicto ok">✔ Se detiene a ___ m del obstáculo</p>  (usar r.margen)
  return `<h3>${nombre}<small>a = ${r.a} m/s²</small></h3>
    <div class="cifras">
      <div><span>Reacción d₁</span><strong>${fmt(r.d1)} m</strong></div>
      <div><span>Frenado d₂</span><strong>${fmt(r.d2)} m</strong></div>
      <div><span>Total</span><strong>${fmt(r.total)} m</strong></div>
    </div>${veredicto}`;
}

// ---------- Pantallas: carga, cuenta regresiva y final ----------
const MENSAJES = [
  "Nuestros mecánicos están ajustando las llantas para la prueba…", "Calibrando los frenos…",
  "Revisando el pronóstico: ¿lloverá en la pista?", "Midiendo los reflejos de los pilotos…",
  "Colocando el obstáculo en la pista…",
];
function pantalla(modo, titulo = "", texto = "") {
  $("#overlay").className = `overlay ${modo}`;
  $("#ov-titulo").textContent = titulo; $("#ov-texto").textContent = texto;
}
async function cargar(promesa) {   // también tapa la espera si el servidor gratuito está "dormido"
  let k = 0, listo = false;
  const ciclo = setInterval(() => { $("#ov-texto").textContent = MENSAJES[++k % MENSAJES.length]; }, 900);
  pantalla("cargando", "CARGANDO…", MENSAJES[0]);
  const prog = $("#ov-prog"), t0 = performance.now(), dur = QUIETO ? 500 : 2600;
  const barra = () => { prog.style.width = `${Math.min((performance.now() - t0) / dur, 0.95) * 100}%`; if (!listo) requestAnimationFrame(barra); };
  barra();
  const [res] = await Promise.all([promesa, esperar(dur)]);
  listo = true; prog.style.width = "100%"; clearInterval(ciclo);
  return res;
}
async function cuentaRegresiva() {
  for (const n of QUIETO ? ["GO!"] : ["READY?", "3", "2", "1", "GO!"]) {
    pantalla("cuenta", n); if (n !== "READY?") Sonido.pip(n === "GO!");
    await esperar(n === "READY?" ? 700 : 450);
  }
  pantalla("oculto");
}
function final(res, obs) {
  const s = res.seca, m = res.mojada;
  Sonido.pararMotor(); (s.choca || m.choca ? Sonido.derrota : Sonido.victoria)();
  if (obs == null) return pantalla("fin", "PRUEBA COMPLETADA", `Seca: ${fmt(s.total)} m · Mojada: ${fmt(m.total)} m`);
  if (!s.choca && !m.choca) return pantalla("fin", "★ STAGE CLEAR ★", "¡Los dos pilotos frenaron a tiempo!");
  if (s.choca && m.choca) return pantalla("fin", "GAME OVER", "Ninguno alcanzó a frenar: ¡baja la velocidad!");
  pantalla("fin", "¡CUIDADO CON LA LLUVIA!", `En seco frenas a tiempo… en mojado chocas a ${fmt(m.v_impacto_kmh, 0)} km/h`);
}

// ---------- Bucle de animación ----------
function cuadro(res, obs, tt) {
  dibujarPista(res, obs, tt);
  VIAS.forEach((v) => hud(res[v], tt));
  grafica($("#gx"), res, "x", tt, "posición (m)", obs);
  // TODO 5: dibujar la gráfica de VELOCIDAD vs tiempo en el canvas #gv, igual que la de posición de arriba,
  //         pero con la clave "v" y la etiqueta "velocidad (km/h)" (sin obstáculo).
}
function animar(res, obs) {
  cancelAnimationFrame(animacion);
  const tFin = Math.max(res.seca.t_fin, res.mojada.t_fin), fin = tFin + 1.4;  // +1,4 s para ver la explosión
  if (FIJO !== null) { cuadro(res, obs, Math.min(Number(FIJO), fin)); if (Number(FIJO) >= tFin) final(res, obs); return; }
  const inicio = performance.now(), sonado = new Set();
  const paso = (ahora) => {
    const tt = Math.min(Math.max(ahora - inicio, 0) / 1000, fin);  // tiempo real: 1 s de pantalla = 1 s de física
    cuadro(res, obs, tt);
    VIAS.forEach((v) => {                                          // efectos: una vez por auto
      const r = res[v], frena = tt > tReaccion(r) && !(r.choca && r.obstaculo <= r.d1);
      if (frena && !sonado.has(v)) { sonado.add(v); Sonido.freno(); }
      if (r.choca && tt >= r.t_fin && !sonado.has(v + "💥")) { sonado.add(v + "💥"); Sonido.choque(); }
    });
    if (tt < tFin) Sonido.motor(Math.max(...VIAS.map((v) => estadoEn(res[v], tt).v)) * 3.6);
    if (tt >= tFin && !$("#overlay").classList.contains("fin")) final(res, obs);
    animacion = tt < fin ? requestAnimationFrame(paso) : null;
  };
  animacion = requestAnimationFrame(paso);
}

let ultimo = null;
async function simular(ev) {
  ev?.preventDefault();
  if (ev) Sonido.iniciar();                                        // el navegador exige un clic para sonar
  const p = leerFormulario();
  $("#error").textContent = typeof p === "string" ? p : "";
  if (typeof p === "string") return;
  $("#btn").disabled = true;
  const calculo = Promise.all(VIAS.map((v) => pedirCalculo(p, v)));
  const [seca, mojada] = FIJO !== null ? await calculo : await cargar(calculo);
  const res = { seca, mojada };
  VIAS.forEach((v) => { const el = $(`#res-${v}`); el.className = `card res ${v}`; el.innerHTML = tarjeta(res[v]); });
  $("#origen").textContent = seca.origen === "servidor"
    ? "✓ Calculado por el servidor en Python (FastAPI)"
    : "Calculado en el navegador (fisica.js)" + (API_URL ? " — el servidor no respondió" : "");
  ultimo = { res, obs: p.obs };
  cuadro(res, p.obs, 0);
  if (FIJO === null) await cuentaRegresiva();
  animar(res, p.obs);
  $("#btn").disabled = false;
}

$("#form").addEventListener("submit", simular);
$("#sonido").addEventListener("click", (e) => { Sonido.iniciar(); e.target.textContent = Sonido.alternar() ? "🔊" : "🔇"; });
$("#kmh").addEventListener("input", () => ($("#kmhTxt").textContent = `${$("#kmh").value} km/h`));
window.addEventListener("resize", () => ultimo && !animacion && cuadro(ultimo.res, ultimo.obs, FIJO ?? 99));
document.fonts.load('8px "Press Start 2P"').finally(simular);
