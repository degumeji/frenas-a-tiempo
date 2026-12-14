// TAREA (Toledo): TODO 6 en este archivo.
// Tarjetas de resultados y pantallas del juego: carga, cuenta regresiva y final.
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
