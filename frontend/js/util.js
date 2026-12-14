// Utilidades compartidas por todos los archivos de js/.
const $ = (s) => document.querySelector(s);
const VIAS = ["seca", "mojada"];
const COLOR = { seca: "#3ce37a", mojada: "#4aa8ff" };
const fmt = (n, d = 1) => n.toLocaleString("es-EC", { minimumFractionDigits: d, maximumFractionDigits: d });
const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FIJO = new URLSearchParams(location.search).get("t");  // ?t=2 congela el instante 2 s (para capturas)
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
let animacion = null;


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
