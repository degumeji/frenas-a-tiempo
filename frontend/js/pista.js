// Pista pixel art (se dibuja a 400×180 y el CSS la agranda sin suavizar).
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
