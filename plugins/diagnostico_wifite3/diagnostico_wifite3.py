#!/usr/bin/env python3
"""Diagnóstico local de Termux, Termux:API y archivos de Wifite3.
Solo consulta el entorno: no cambia ajustes ni interactúa con redes.
"""
import json
import shutil
import subprocess
from pathlib import Path

PROJECT = Path.home() / "wifit3"


def run_command(command, timeout=10):
    try:
        result = subprocess.run(
            command, capture_output=True, text=True,
            timeout=timeout, check=False
        )
        return result.returncode, result.stdout.strip(), result.stderr.strip()
    except FileNotFoundError:
        return 127, "", f"No se encontró: {command[0]}"
    except subprocess.TimeoutExpired:
        return 124, "", f"Tiempo de espera agotado ({timeout} s)"
    except Exception as exc:
        return 1, "", str(exc)


def show_tool(label, executable):
    path = shutil.which(executable)
    print(f"{label}: {path or 'no instalado / no está en PATH'}")


def check_project():
    print("\n[Proyecto Wifite3]")
    if not PROJECT.is_dir():
        print(f"No se encontró {PROJECT}")
        return
    print(f"Carpeta encontrada: {PROJECT}")
    for name in ("pyproject.toml", "uv.lock", ".venv", "src", "tests"):
        print(f"{name}: {'presente' if (PROJECT / name).exists() else 'no encontrado'}")


def check_wifi_api():
    print("\n[Termux:API - información Wi-Fi]")
    code, stdout, stderr = run_command(
        ["termux-wifi-connectioninfo"], timeout=12
    )
    if code != 0:
        print(f"No se pudo consultar (código {code}).")
        if stderr:
            print("Detalle:", stderr)
        return
    try:
        data = json.loads(stdout)
    except json.JSONDecodeError:
        print("La respuesta no es JSON válido.")
        print(stdout or "(respuesta vacía)")
        return
    print("API respondió correctamente.")
    for label, key in (
        ("Estado", "supplicant_state"),
        ("IP local", "ip"),
        ("Frecuencia MHz", "frequency_mhz"),
        ("Velocidad Mbps", "link_speed_mbps"),
        ("RSSI dBm", "rssi"),
        ("SSID", "ssid"),
    ):
        print(f"{label}: {data.get(key, 'No disponible')}")


def check_usb_listing():
    print("\n[Enumeración USB]")
    if not shutil.which("termux-usb"):
        print("termux-usb no está instalado.")
        return
    code, stdout, stderr = run_command(["termux-usb", "-l"], timeout=8)
    if code == 0:
        print(stdout or "La lista está vacía.")
    else:
        print(f"No se pudo consultar (código {code}).")
        if stderr:
            print("Detalle:", stderr)


def main():
    print("=" * 48)
    print(" DIAGNÓSTICO TERMUX / WIFITE3")
    print(" Solo lectura; no configura ni prueba redes.")
    print("=" * 48)
    show_tool("Python", "python")
    show_tool("Git", "git")
    show_tool("UV", "uv")
    check_project()
    check_wifi_api()
    check_usb_listing()
    print("\nDiagnóstico terminado.")


if __name__ == "__main__":
    main()
