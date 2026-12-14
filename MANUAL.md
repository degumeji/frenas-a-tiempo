# 📘 Manual para estudiantes — Proyecto «¿Frenas a tiempo?»

Física FIS220 · Tecnológico Universitario Argos · Ordinario II 2026 · Docente: Ing. Derek Mejía Soria

Este manual explica, paso a paso, cómo descargar el proyecto, completar tu parte y entregarla con un **Pull Request**.
Léelo completo una vez antes de empezar (15 minutos).

---

## 1. ¿Qué vamos a construir?

Una página web que simula la frenada de un auto en **vía seca y mojada**. El usuario escribe la velocidad, su tiempo de
reacción y a qué distancia hay un obstáculo; la app anima dos autos, dice si chocan y a qué velocidad, y dibuja las
gráficas **posición–tiempo** y **velocidad–tiempo**.

La app ya funciona a medias. Faltan **9 tareas** marcadas en el código con la palabra `TODO`. Ese es tu trabajo.

| Parte | Carpeta | Lenguaje | Qué hace |
|---|---|---|---|
| **Backend** | `backend/` | Python (FastAPI) | Hace los cálculos de física y los entrega por internet (API) |
| **Frontend** | `frontend/` | HTML, CSS, JavaScript | La pantalla: formulario, animación y gráficas |

---

## 2. Lo que necesitas instalar (una sola vez)

| Programa | Para qué | Descarga |
|---|---|---|
| **Cuenta de GitHub** | Guardar y compartir el código | github.com → *Sign up* (usa tu correo) |
| **Git** | Descargar y subir cambios | git-scm.com/downloads (en Windows: siguiente, siguiente…) |
| **Visual Studio Code** | Editar el código | code.visualstudio.com |
| **Python 3.10 o más** | Correr el backend | python.org/downloads — en Windows marca ✅ *Add Python to PATH* |

Comprueba en una terminal (en VS Code: menú *Terminal → New Terminal*):
```bash
git --version
python --version        # en Mac puede ser: python3 --version
```

Configura tu nombre en Git (una sola vez):
```bash
git config --global user.name "Tu Nombre Apellido"
git config --global user.email "el-correo-de-tu-cuenta-de-github@ejemplo.com"
```

---

## 3. Entrar al proyecto

1. Envía tu **usuario de GitHub** al docente.
2. Te llegará un correo: **"You've been invited to collaborate"** → botón **Accept invitation**.
3. Descarga (clona) el proyecto en tu computadora:
```bash
git clone https://github.com/degumeji/frenas-a-tiempo.git
cd frenas-a-tiempo
code .                  # abre la carpeta en VS Code
```
> La primera vez que subas algo, Git te pedirá iniciar sesión en GitHub: acepta en la ventana del navegador.

---

## 4. Regla de oro: trabaja en TU rama 🌿

La rama `main` es la versión oficial. **Nunca trabajes directo en `main`.** Cada uno crea su propia rama:

```bash
git checkout main
git pull                                 # baja lo último
git checkout -b alvear-fisica            # crea TU rama (cambia el nombre)
```
Nombres sugeridos: `alvear-fisica`, `toledo-graficas`, `segura-pantalla`.

---

## 5. Cómo ver la app y correr las pruebas

### Frontend (la pantalla)
Abre `frontend/index.html` con doble clic (se abre en el navegador). Cada vez que cambies algo, guarda y **recarga** (F5).

### Backend (Python)
```bash
cd backend
python -m venv .venv                     # crea un entorno (solo la primera vez)
.venv\Scripts\activate                   # Windows   (en Mac/Linux:  source .venv/bin/activate)
pip install -r requirements.txt pytest   # instala FastAPI (solo la primera vez)
pytest -q                                # corre las pruebas
uvicorn main:app --reload                # enciende la API → abre http://127.0.0.1:8000/docs
```
En `/docs` puedes probar la API con el botón **Try it out**.

> ❗ Al inicio **las pruebas fallan a propósito** (salen en rojo). Cuando completes los TODO de física, pasarán en verde ✅.

---

## 6. Tus tareas

### 🧮 Alvear — Física (backend y su copia en JavaScript)
| TODO | Archivo | Qué hacer |
|---|---|---|
| 1 | `backend/fisica.py` | Distancia de frenado: `d2 = v² / (2·a)` |
| 2 | `backend/fisica.py` | Instante en que se detiene: `t_fin = t + v / a` |
| 3 | `backend/fisica.py` | Velocidad de choque: `vi = √(v² − 2·a·(obstáculo − d1))` y `t_fin = t + (v − vi)/a` |
| 1–3 | `frontend/js/fisica.js` | Copiar la misma lógica en JavaScript (`Math.sqrt`, `Math.max`) |

**¿Cómo sé que está bien?** `pytest -q` dice `3 passed`, y en la app a 60 km/h, vía seca, sale **Total 36,5 m**.
Ojo: en Python la potencia es `v ** 2` o `v * v` (no `v^2`).

### 📈 Toledo — Validaciones, gráfica y resultados (carpeta `frontend/js/`)
| TODO | Qué hacer |
|---|---|
| 4 (`js/datos.js`) | Validar el tiempo de reacción (0,1 a 3 s) y el obstáculo (1 a 500 m). Copia el modelo de la velocidad. |
| 5 (`js/app.js`) | Dibujar la gráfica **velocidad–tiempo** (una línea, igual a la de posición pero con `"v"`). |
| 6 (`js/pantallas.js`) | Mostrar el veredicto: "💥 Choca a __ km/h" o "✔ Se detiene a __ m del obstáculo". |

**¿Cómo sé que está bien?** Con 80 km/h y obstáculo a 50 m: vía seca **choca a 37 km/h**, mojada **a 59 km/h**.
Con tiempo de reacción 5 debe salir un mensaje de error.

### 🎨 Segura — Pantalla y contenido (`frontend/index.html` y `frontend/css/estilos.css`)
| TODO | Qué hacer |
|---|---|
| 7 | Escribir "La física detrás": fórmulas de reacción, frenado, total y choque. |
| 8 | Crear una sección **"Consejos de seguridad"** con 3 consejos (usa la clase `card`). |
| 9 | Poner los nombres de los integrantes en el pie de página. |

Extra opcional: mejorar colores, revisar que se vea bien en el celular (en el navegador: F12 → ícono de celular).

### ➕ ¿Quieres sumarte? (voluntarios del paralelo)
Cualquier compañero del curso puede aportar. Pasos: 1) envía tu usuario de GitHub al docente, 2) elige **una** tarea
extra de esta lista y avísala en Classroom (para que no la repitan dos personas), 3) trabaja en tu rama
(ej. `perez-sonido`) y entrega con un Pull Request como todos.

| Extra | Archivo | Idea |
|---|---|---|
| E1 | `backend/test_fisica.py` | Agregar 2 pruebas nuevas (ej. 120 km/h vía seca = 112,7 m) |
| E2 | `frontend/js/app.js` | Botón "Repetir" y opción de animación en cámara lenta (x0,5) |
| E3 | `frontend/js/sonido.js` | Música de fondo chiptune durante la carrera (usa `tono()` como modelo) |
| E4 | `frontend/index.html` + `js/pantallas.js` | Tabla automática con la distancia total para 30, 50, 80, 100 y 120 km/h |
| E5 | `frontend/js/pantallas.js` | Botón "Compartir resultado" que copie un texto como: *"A 80 km/h con lluvia necesito 84 m para frenar"* |
| E6 | `frontend/css/estilos.css` | Modo claro / oscuro y revisión completa en celular |

---

## 7. Guardar y subir tu trabajo

```bash
git status                               # ver qué cambiaste
git add .
git commit -m "Completo TODO 1 y 2: distancia y tiempo de frenado"
git push -u origin alvear-fisica         # la primera vez; después basta: git push
```
Haz commits pequeños y con mensajes claros (qué hiciste, no "cambios").

---

## 8. Entregar: el Pull Request (PR)

1. Entra a github.com/degumeji/frenas-a-tiempo. Aparece un aviso amarillo → **Compare & pull request**.
2. Título: qué hiciste (ej. *"Física: distancia de frenado y choque"*). En la descripción escribe qué TODO completaste.
3. **Create pull request**.
4. Espera las pruebas automáticas (✔ verde o ✘ roja). Si salen rojas, corrige en tu rama y vuelve a hacer `git push`.
5. El docente revisa: puede **aprobar** y unir (*merge*) o dejar **comentarios** para que corrijas.

Cuando tu PR se une a `main`, la página se actualiza sola en 1–2 minutos:
**https://degumeji.github.io/frenas-a-tiempo/**

---

## 9. Problemas frecuentes

| Problema | Solución |
|---|---|
| `git` o `python` "no se reconoce como comando" | Reinstala marcando *Add to PATH* y reinicia VS Code |
| `permission denied` al hacer `git push` | Acepta la invitación del repositorio (correo de GitHub) e inicia sesión |
| `rejected … fetch first` | Ejecuta `git pull` y luego `git push` otra vez |
| Cambié algo y la página no cambia | Guarda el archivo (Ctrl+S) y recarga con Ctrl+F5 |
| La pantalla queda en blanco o no anima | F12 → pestaña *Console*: lee el error rojo (archivo y número de línea) |
| `ModuleNotFoundError: fastapi` | Activa el entorno (`.venv`) y corre `pip install -r requirements.txt` |
| Me equivoqué y quiero volver a como estaba un archivo | `git checkout -- nombre-del-archivo` |

---

## 10. Fechas

| Fecha | Entrega |
|---|---|
| **Miércoles 16/12** | En clase: clonar, crear rama, primeros TODO |
| **Domingo 20/12** | Tu Pull Request abierto con todas tus tareas |
| **Lunes 21/12** | ENTREGA FINAL: app publicada y funcionando |
| **4–8/01** | Feria de proyectos (la app se muestra con un QR) |

¿Dudas? Pregunta en clase o deja un comentario en tu Pull Request. ¡Éxitos! 🚗
