"""API del proyecto ¿Frenas a tiempo?  ·  uvicorn main:app --reload"""
from typing import Literal, Optional

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from fisica import calcular

app = FastAPI(title="¿Frenas a tiempo? — API", version="1.0")
# API pública de solo lectura (solo cálculos): se permite llamarla desde cualquier página
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["GET"])


@app.get("/")
def salud():
    return {"ok": True, "docs": "/docs"}


@app.get("/api/frenado")
def frenado(
    kmh: float = Query(..., ge=1, le=200, description="Velocidad del auto (km/h)"),
    t: float = Query(1.0, ge=0.1, le=3, description="Tiempo de reacción (s)"),
    via: Literal["seca", "mojada"] = "seca",
    obstaculo: Optional[float] = Query(None, gt=0, le=500, description="Distancia al obstáculo (m)"),
):
    return calcular(kmh, t, via, obstaculo)
