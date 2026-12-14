// TAREAS (Toledo): completar los TODO 4, 5 y 6 de este archivo.
// Vista: lee el formulario, pide los cálculos (backend Python o fisica.js) y anima los resultados.
const $ = (s) => document.querySelector(s);
const VIAS = ["seca", "mojada"];
const COLOR = { seca: "#22c55e", mojada: "#3b82f6" };
const fmt = (n, d = 1) => n.toLocaleString("es-EC", { minimumFractionDigits: d, maximumFractionDigits: d });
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
  if (tt >= r.t_fin) return s[s.length - 1];
  if (tt <= 0 || s.length < 2) return s[0];
  const i = Math.min(Math.floor(tt / r.dt), s.length - 2), a = s[i], b = s[i + 1];
  const k = b.t > a.t ? (tt - a.t) / (b.t - a.t) : 0;
  return { t: tt, x: a.x + (b.x - a.x) * k, v: a.v + (b.v - a.v) * k };
}

// ---------- Canvas nítido en cualquier pantalla ----------
function lienzo(canvas) {
  const r = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

// ---------- Pista con los dos autos ----------
function dibujarAuto(ctx, xFrente, y, color, frenando) {
  const L = 58, H = 22, x = xFrente - L;
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(x + 3, y + H / 2 + 6, L - 4, 4);           // sombra
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y - H / 2, L, H, 7); ctx.fill();    // carrocería
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.roundRect(x + 16, y - H / 2 + 3, 24, H - 6, 4); ctx.fill(); // techo
  ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.roundRect(x + 30, y - H / 2 + 5, 9, H - 10, 2); ctx.fill(); // parabrisas
  ctx.fillStyle = "#111";                                                                      // llantas
  for (const dx of [10, L - 14]) { ctx.fillRect(x + dx, y - H / 2 - 4, 10, 4); ctx.fillRect(x + dx, y + H / 2, 10, 4); }
  ctx.fillStyle = "#fef08a"; ctx.fillRect(xFrente - 3, y - H / 2 + 2, 3, 5); ctx.fillRect(xFrente - 3, y + H / 2 - 7, 3, 5); // faros
  ctx.fillStyle = frenando ? "#ff2d2d" : "#7f1d1d";                                            // luces de freno
  ctx.fillRect(x, y - H / 2 + 2, 3, 5); ctx.fillRect(x, y + H / 2 - 7, 3, 5);
  if (frenando) { ctx.shadowColor = "#ff2d2d"; ctx.shadowBlur = 14; ctx.fillRect(x, y - H / 2 + 2, 3, 5); ctx.fillRect(x, y + H / 2 - 7, 3, 5); ctx.shadowBlur = 0; }
}

function dibujarPista(res, obs, tt) {
  const { ctx, w, h } = lienzo($("#pista"));
  const largo = Math.max(res.mojada.total, res.seca.total, obs || 0) * 1.08 + 4;
  const x0 = 66, esc = (w - x0 - 16) / largo, px = (m) => x0 + m * esc;
  const carril = (h - 40) / 2;

  VIAS.forEach((via, i) => {
    const r = res[via], y0 = 8 + i * carril, yc = y0 + carril / 2, e = estadoEn(r, tt);
    ctx.fillStyle = "#1f2937"; ctx.fillRect(0, y0, w, carril - 6);                       // asfalto
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.setLineDash([16, 14]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, y0 + carril - 8); ctx.lineTo(w, y0 + carril - 8); ctx.stroke(); ctx.setLineDash([]);
    if (via === "mojada") {                                                               // lluvia
      ctx.strokeStyle = "rgba(147,197,253,.35)"; ctx.lineWidth = 1;
      for (let k = 0; k < 40; k++) {
        const rx = (k * 97 + tt * 140) % w, ry = y0 + ((k * 53 + tt * 300) % (carril - 10));
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 9); ctx.stroke();
      }
    }
    const xr = Math.min(e.x, r.d1);                                                       // zonas recorridas
    ctx.fillStyle = "rgba(250,204,21,.45)"; ctx.fillRect(px(0), yc - 16, xr * esc, 32);
    if (e.x > r.d1) { ctx.fillStyle = "rgba(239,68,68,.45)"; ctx.fillRect(px(r.d1), yc - 16, (e.x - r.d1) * esc, 32); }

    if (obs) {                                                                            // obstáculo (barrera)
      const xo = px(obs);
      for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? "#f8fafc" : "#f97316"; ctx.fillRect(xo, yc - 21 + k * 7, 8, 7); }
    }
    const frenando = tt > r.serie[0].t + (r.d1 / Math.max(r.v, 1e-9)) && e.v > 0.01;
    dibujarAuto(ctx, px(e.x), yc, COLOR[via], frenando);

    ctx.fillStyle = COLOR[via]; ctx.font = "700 12px system-ui"; ctx.textAlign = "left";
    ctx.fillText(via === "seca" ? "VÍA SECA" : "VÍA MOJADA", 8, y0 + 16);
    ctx.fillStyle = "#e5ecf6"; ctx.font = "600 12px system-ui";
    ctx.fillText(`${fmt(e.v * 3.6, 0)} km/h`, 8, y0 + 32);

    if (tt >= r.t_fin) {                                                                   // final: choque o se detuvo
      ctx.textAlign = "center"; ctx.font = "800 15px system-ui";
      const xt = Math.min(Math.max(px(e.x) - 30, 120), w - 120);
      if (r.choca) {
        ctx.font = "28px system-ui"; ctx.fillText("💥", px(e.x) + 2, yc + 10);
        ctx.font = "800 14px system-ui"; ctx.fillStyle = "#fca5a5";
        ctx.fillText(`¡CHOQUE a ${fmt(r.v_impacto_kmh, 0)} km/h!`, xt, y0 + 18);
      } else {
        ctx.fillStyle = "#86efac"; ctx.fillText(`✔ Se detuvo en ${fmt(r.total)} m`, xt, y0 + 18);
      }
    }
  });

  ctx.fillStyle = "#93a3bd"; ctx.font = "11px system-ui"; ctx.textAlign = "center";         // regla en metros
  const paso = [5, 10, 20, 25, 50, 100].find((p) => (largo / p) <= 10) || 100;
  for (let m = 0; m <= largo; m += paso) {
    ctx.fillRect(px(m), h - 30, 1, 6); ctx.fillText(`${m} m`, px(m), h - 12);
  }
}

// ---------- Gráficas x–t y v–t ----------
function grafica(canvas, res, clave, tt, unidad, obs) {
  const { ctx, w, h } = lienzo(canvas);
  const m = { l: 46, r: 12, t: 10, b: 28 }, W = w - m.l - m.r, H = h - m.t - m.b;
  const val = (p) => (clave === "v" ? p.v * 3.6 : p.x);
  const tMax = Math.max(res.seca.t_fin, res.mojada.t_fin) || 1;
  const yMax = Math.max(...VIAS.flatMap((v) => res[v].serie.map(val)), obs && clave === "x" ? obs : 0) * 1.1 || 1;
  const X = (t) => m.l + (t / tMax) * W, Y = (y) => m.t + H - (y / yMax) * H;

  ctx.font = "11px system-ui"; ctx.fillStyle = "#93a3bd"; ctx.strokeStyle = "#22304d"; ctx.lineWidth = 1;
  for (let k = 0; k <= 4; k++) {
    const y = (yMax / 4) * k;
    ctx.beginPath(); ctx.moveTo(m.l, Y(y)); ctx.lineTo(w - m.r, Y(y)); ctx.stroke();
    ctx.textAlign = "right"; ctx.fillText(fmt(y, 0), m.l - 6, Y(y) + 4);
  }
  ctx.textAlign = "center";
  for (let k = 0; k <= 5; k++) ctx.fillText(`${fmt((tMax / 5) * k)} s`, X((tMax / 5) * k), h - 8);
  ctx.save(); ctx.translate(12, m.t + H / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(unidad, 0, 0); ctx.restore();

  if (obs && clave === "x") {
    ctx.strokeStyle = "#f97316"; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(m.l, Y(obs)); ctx.lineTo(w - m.r, Y(obs)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#f97316"; ctx.textAlign = "left"; ctx.fillText("obstáculo", m.l + 4, Y(obs) - 4);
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
    ctx.fillStyle = COLOR[via]; ctx.beginPath(); ctx.arc(X(e.t), Y(val(e)), 4.5, 0, 7); ctx.fill();
  });
}

// ---------- Resultados ----------
function tarjeta(r) {
  const nombre = r.via === "seca" ? "Vía seca" : "Vía mojada";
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

function animar(res, obs) {
  cancelAnimationFrame(animacion);
  const inicio = performance.now(), fin = Math.max(res.seca.t_fin, res.mojada.t_fin) + 0.3;
  const fijo = new URLSearchParams(location.search).get("t");  // ?t=2 congela el instante 2 s (para capturas)
  const cuadro = (ahora) => {
    const tt = fijo !== null ? Math.min(Number(fijo), fin)
      : Math.min(Math.max(ahora - inicio, 0) / 1000, fin);  // tiempo real: 1 s de pantalla = 1 s de física
    dibujarPista(res, obs, tt);
    grafica($("#gx"), res, "x", tt, "posición (m)", obs);
    // TODO 5: dibujar la gráfica de VELOCIDAD vs tiempo en el canvas #gv, igual que la de posición de arriba,
    //         pero con la clave "v" y la etiqueta "velocidad (km/h)" (sin obstáculo).
    if (tt < fin) animacion = requestAnimationFrame(cuadro);
  };
  animacion = requestAnimationFrame(cuadro);
}

let ultimo = null;
async function simular(ev) {
  ev?.preventDefault();
  const p = leerFormulario();
  $("#error").textContent = typeof p === "string" ? p : "";
  if (typeof p === "string") return;
  $("#btn").disabled = true;
  const [seca, mojada] = await Promise.all(VIAS.map((v) => pedirCalculo(p, v)));
  $("#btn").disabled = false;
  const res = { seca, mojada };
  VIAS.forEach((v) => { const el = $(`#res-${v}`); el.className = `card res ${v}`; el.innerHTML = tarjeta(res[v]); });
  $("#origen").textContent = seca.origen === "servidor"
    ? "✓ Calculado por el servidor en Python (FastAPI)"
    : "Calculado en el navegador (fisica.js)" + (API_URL ? " — el servidor no respondió" : "");
  ultimo = { res, obs: p.obs };
  animar(res, p.obs);
}

$("#form").addEventListener("submit", simular);
$("#kmh").addEventListener("input", () => ($("#kmhTxt").textContent = `${$("#kmh").value} km/h`));
window.addEventListener("resize", () => ultimo && animar(ultimo.res, ultimo.obs));
simular();
