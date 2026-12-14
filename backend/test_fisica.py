"""Casos de prueba de la Sección 3.4 del primer avance.  Correr:  python -m pytest  (o python test_fisica.py)"""
from fisica import calcular


def test_casos_del_avance():
    casos = [(60, "seca", 36.5), (30, "seca", 13.3), (80, "mojada", 84.0), (100, "seca", 82.9), (120, "mojada", 172.2)]
    for kmh, via, esperado in casos:
        assert round(calcular(kmh, 1, via)["total"], 1) == esperado, (kmh, via)


def test_choque_80kmh_obstaculo_50m():
    assert round(calcular(80, 1, "seca", 50)["v_impacto_kmh"]) == 37
    assert round(calcular(80, 1, "mojada", 50)["v_impacto_kmh"]) == 59


def test_se_detiene_antes():
    r = calcular(60, 1, "seca", 50)
    assert not r["choca"] and round(r["margen"], 1) == 13.5
    assert r["serie"][-1]["v"] == 0


if __name__ == "__main__":
    test_casos_del_avance(); test_choque_80kmh_obstaculo_50m(); test_se_detiene_antes(); print("OK: todas las pruebas pasan")
