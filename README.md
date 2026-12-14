# ¿Frenas a tiempo? 🚗💥

Proyecto de Aula · Física FIS220 · Tecnológico Universitario Argos · Ordinario II 2026 · Docente: Ing. Derek Mejía Soria

Aplicación web que simula la frenada de un auto en **vía seca y mojada**, muestra si alcanza a detenerse antes de un
obstáculo y grafica **posición–tiempo** y **velocidad–tiempo**.

## La física

| Etapa | Movimiento | Fórmula |
|---|---|---|
| Reacción (el conductor aún no frena) | MRU | d₁ = v · t |
| Frenado hasta detenerse | MRUV | d₂ = v² / (2a) |
| Distancia total | | d = d₁ + d₂ |
| Velocidad de choque (si el obstáculo está antes de d) | MRUV | v² = v₀² − 2a(x − d₁) |

Desaceleración a = μ·g: **vía seca 7 m/s²**, **vía mojada 4 m/s²**. Velocidad en km/h ÷ 3,6 = m/s.

## Estructura (frontend + backend)

```
frenas-a-tiempo/
├── backend/                ← Python (FastAPI): hace los cálculos
│   ├── fisica.py           ← las fórmulas (lo más importante del proyecto)
│   ├── main.py             ← la API:  GET /api/frenado?kmh=80&t=1&via=mojada&obstaculo=50
│   ├── test_fisica.py      ← casos de prueba (los mismos del primer avance)
│   └── requirements.txt
├── frontend/               ← lo que ve el usuario (GitHub Pages)
│   ├── index.html          ← la pantalla (estructura)
│   ├── css/estilos.css     ← el diseño retro
│   └── js/                 ← la programación, un archivo por tarea:
│       ├── config.js       ← dirección del backend (API_URL)
│       ├── util.js         ← funciones compartidas
│       ├── fisica.js       ← copia de fisica.py en JavaScript (respaldo si el servidor no responde)
│       ├── datos.js        ← lee el formulario y llama al backend
│       ├── pista.js        ← dibuja la pista y los autos en pixel art
│       ├── consola.js      ← HUD y cálculo en vivo
│       ├── graficas.js     ← gráficas x–t y v–t
│       ├── pantallas.js    ← resultados, carga, cuenta regresiva y final
│       ├── sonido.js       ← efectos de sonido retro (Web Audio)
│       └── app.js          ← programa principal: une todo
└── render.yaml             ← configuración para publicar el backend en Render
```

**¿Cómo se conectan?** El frontend llama al backend (`/api/frenado`). Si el servidor gratuito está "dormido" o no hay
internet, usa `fisica.js` y la app funciona igual. Al pie de la página se indica quién hizo el cálculo.

## Correr en tu computadora

**Backend** (necesitas Python 3.10 o más):
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt pytest
pytest -q                        # deben pasar todas las pruebas
uvicorn main:app --reload        # abre http://127.0.0.1:8000/docs para probar la API
```

**Frontend:** abre `frontend/index.html` en el navegador (doble clic). Para que use tu backend local,
cambia en `frontend/js/config.js`:  `const API_URL = "http://127.0.0.1:8000";`

## Publicar

- **Frontend:** se publica solo en GitHub Pages cada vez que se sube un cambio a `main` (ver pestaña *Actions*).
- **Backend:** en [render.com](https://render.com) → *New* → *Blueprint* → elegir este repositorio. Copiar la
  dirección que da Render (ej. `https://frenas-a-tiempo-api.onrender.com`) en `frontend/js/config.js`.

## Para los estudiantes

👉 Lee el **[MANUAL.md](MANUAL.md)**: instalación, cómo trabajar en tu rama, tus tareas (`TODO`) y cómo entregar con un
Pull Request. Al inicio las pruebas fallan a propósito: se ponen en verde cuando completan la física.

## Casos de prueba (t = 1 s)

| Velocidad | Vía | Total esperado |
|---|---|---|
| 30 km/h | seca | 13,3 m |
| 60 km/h | seca | 36,5 m |
| 80 km/h | mojada | 84,0 m |
| 100 km/h | seca | 82,9 m |
| 120 km/h | mojada | 172,2 m |
| 80 km/h, obstáculo a 50 m | seca / mojada | choca a 37 / 59 km/h |
| 0 o 250 km/h | — | mensaje de error |
