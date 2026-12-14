// TAREA (Toledo): TODO 4 en este archivo.
// Datos: lee el formulario y pide los cálculos (backend Python o, si no responde, fisica.js).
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
