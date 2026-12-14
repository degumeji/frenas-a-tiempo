"""Física del frenado: MRU (reacción) + MRUV (frenado) + choque con un obstáculo.

TAREAS (Alvear): completar los TODO 1, 2 y 3. Cuando estén bien, `pytest -q` pasa en verde.
"""
from math import sqrt

DESACELERACION = {"seca": 7.0, "mojada": 4.0}  # a = μ·g  (μ ≈ 0,7 seca · 0,4 mojada · g = 10 m/s²)
DT = 0.05  # paso de tiempo de la serie para las gráficas (s)


def calcular(kmh, t=1.0, via="seca", obstaculo=None):
    a = DESACELERACION[via]
    v = kmh / 3.6                      # km/h → m/s
    d1 = v * t                         # reacción (MRU)

    # TODO 1: distancia de frenado hasta detenerse (MRUV).  Fórmula: d₂ = v² / (2·a)
    d2 = 0

    total = d1 + d2

    # TODO 2: instante en que el auto se detiene = tiempo de reacción + tiempo de frenado.
    #         El tiempo de frenado sale de v_final = v − a·t  con v_final = 0   →   t_frenado = v / a
    t_fin = t

    choca = obstaculo is not None and obstaculo < total
    v_impacto = None
    if choca:
        if obstaculo <= d1:            # choca antes de empezar a frenar
            vi, t_fin = v, obstaculo / v
        else:
            # TODO 3: velocidad con la que llega al obstáculo y el instante del choque.
            #   distancia frenando antes del choque: s = obstaculo − d1
            #   velocidad al chocar (MRUV):          vi = sqrt(v² − 2·a·s)   (usar max(…, 0) para evitar negativos)
            #   instante del choque:                 t_fin = t + (v − vi) / a
            vi = v
            t_fin = t
        v_impacto = vi * 3.6

    def estado(tt):
        if tt <= t:
            return v * tt, v
        tau = tt - t
        return d1 + v * tau - a * tau * tau / 2, v - a * tau

    serie = []
    for i in range(int(t_fin / DT) + 2):
        tt = min(i * DT, t_fin)
        x, vel = estado(tt)
        serie.append({"t": round(tt, 3), "x": round(x, 2), "v": round(vel, 3)})
        if tt == t_fin:
            break

    r2 = lambda n: None if n is None else round(n, 2)
    return {
        "via": via, "a": a, "v": r2(v), "d1": r2(d1), "d2": r2(d2), "total": r2(total),
        "obstaculo": obstaculo, "choca": choca, "v_impacto_kmh": r2(v_impacto),
        "margen": r2(obstaculo - total) if obstaculo is not None and not choca else None,
        "t_fin": r2(t_fin), "dt": DT, "serie": serie,
    }
