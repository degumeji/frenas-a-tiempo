// TAREA (Toledo): TODO 5 en este archivo.
// Programa principal: une todo y controla la animación.
function cuadro(res, obs, tt) {
  dibujarPista(res, obs, tt);
  VIAS.forEach((v) => hud(res[v], tt));
grafica($("#gx"), res, "x", tt, "posición (m)", obs);
  grafica($("#gv"), res, "v", tt, "velocidad (km/h)"); 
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
