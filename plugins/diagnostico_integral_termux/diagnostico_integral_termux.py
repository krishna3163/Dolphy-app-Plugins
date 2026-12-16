#!/usr/bin/env python3
"""
Diagnóstico integral local para Termux:
- AIRTRACE: archivos, dependencias y estructura básica.
- Termux:API: consulta Wi-Fi y batería con tiempo límite.
- Wifite3: archivos, metadatos del proyecto, Git, UV y entorno virtual.
- USB: enumera dispositivos si termux-usb está disponible.

Este script es SOLO de diagnóstico. No ejecuta Wifite3, no activa modo monitor,
no captura tráfico, no prueba contraseñas, no modifica archivos y no envía
información a Internet. Los datos consultados se muestran únicamente aquí.
"""

import importlib.util
import json
import shutil
import subprocess
from pathlib import Path

HOME = Path.home()
AIRTRACE_DIR = HOME / "AITRACE"
AIRTRACE_FILE = AIRTRACE_DIR / "airtrace.py"
AIRTRACE_CSV = AIRTRACE_DIR / "airtrace_historico.csv"
WIFITE_DIR = HOME / "wifit3"


def heading(title):
    print("\n" + "=" * 58)
    print(title)
    print("=" * 58)


def run_command(command, timeout=10):
    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False,
        )
        return result.returncode, result.stdout.strip(), result.stderr.strip()
    except FileNotFoundError:
        return 127, "", f"No se encontró el comando: {command[0]}"
    except subprocess.TimeoutExpired:
        return 124, "", f"Tiempo de espera agotado ({timeout} segundos)"
    except Exception as exc:
        return 1, "", str(exc)


def show_path(label, path):
    if path.exists():
        if path.is_file():
            print(f"[OK] {label}: {path} ({path.stat().st_size:,} bytes)")
        else:
            print(f"[OK] {label}: {path}/")
    else:
        print(f"[FALTA] {label}: {path}")


def check_tools():
    heading("1. HERRAMIENTAS DE TERMUX")
    for label, executable, version_args in (
        ("Python", "python", ["--version"]),
        ("Git", "git", ["--version"]),
        ("UV", "uv", ["--version"]),
        ("Ping", "ping", ["-V"]),
    ):
        path = shutil.which(executable)
        if not path:
            print(f"[FALTA] {label}: no está instalado o no está en PATH")
            continue
        code, out, err = run_command([executable, *version_args], timeout=5)
        version = out or err or f"disponible ({path})"
        print(f"[OK] {label}: {version.splitlines()[0]}")


def check_airtrace():
    heading("2. AIRTRACE")
    show_path("Carpeta AIRTRACE", AIRTRACE_DIR)
    show_path("Programa airtrace.py", AIRTRACE_FILE)
    show_path("Historial CSV", AIRTRACE_CSV)

    if importlib.util.find_spec("rich"):
        print("[OK] Dependencia Python 'rich' disponible")
    else:
        print("[FALTA] Dependencia Python 'rich'")

    if AIRTRACE_FILE.is_file():
        try:
            source = AIRTRACE_FILE.read_text(encoding="utf-8", errors="replace")
            for marker, description in (
                ("def wifi_info", "función de consulta Wi-Fi"),
                ("def salvar_csv", "función de guardado CSV"),
                ("def testar_ping", "prueba de ping"),
                ("def testar_dns", "prueba DNS"),
                ("def testar_internet", "prueba de Internet"),
                ("def main", "función principal"),
            ):
                status = "[OK]" if marker in source else "[AVISO]"
                print(f"{status} {description}")
        except OSError as exc:
            print(f"[ERROR] No se pudo leer airtrace.py: {exc}")


def check_api_command(command, label):
    print(f"\n{label}")
    if not shutil.which(command):
        print(f"[FALTA] {command} no está instalado o no está en PATH")
        return

    code, stdout, stderr = run_command([command], timeout=12)
    if code != 0:
        print(f"[AVISO] No respondió correctamente (código {code})")
        if stderr:
            print("Detalle:", stderr)
        return

    try:
        data = json.loads(stdout)
        print("[OK] Respuesta JSON recibida")
        if command == "termux-wifi-connectioninfo":
            # Se muestran datos técnicos locales para ayudar a diagnosticar.
            for key, name in (
                ("supplicant_state", "Estado"),
                ("ip", "IP local"),
                ("frequency_mhz", "Frecuencia MHz"),
                ("link_speed_mbps", "Velocidad Mbps"),
                ("rssi", "RSSI dBm"),
                ("ssid", "SSID"),
            ):
                print(f"{name}: {data.get(key, 'No disponible')}")
        else:
            for key in ("percentage", "status", "health", "temperature"):
                if key in data:
                    print(f"{key}: {data[key]}")
    except json.JSONDecodeError:
        print("[AVISO] El comando respondió, pero la salida no era JSON válido")
        print(stdout[:500] if stdout else "(salida vacía)")


def check_termux_api():
    heading("3. TERMUX:API")
    check_api_command(
        "termux-wifi-connectioninfo",
        "Consulta de información Wi-Fi:",
    )
    check_api_command(
        "termux-battery-status",
        "Consulta del estado de batería:",
    )


def check_wifite():
    heading("4. WIFITE3 — REVISIÓN DE ARCHIVOS (SIN EJECUTARLO)")
    show_path("Carpeta Wifite3", WIFITE_DIR)

    if not WIFITE_DIR.is_dir():
        return

    for name in (
        "pyproject.toml",
        "uv.lock",
        "AGENTS.md",
        ".venv",
        "src",
        "tests",
        "docs",
    ):
        show_path(name, WIFITE_DIR / name)

    if (WIFITE_DIR / ".git").is_dir() and shutil.which("git"):
        code, out, err = run_command(
            ["git", "-C", str(WIFITE_DIR), "status", "--short"],
            timeout=8,
        )
        if code == 0:
            print("[OK] Git: repositorio reconocido")
            print("Cambios pendientes:" if out else "Sin cambios pendientes reportados.")
            if out:
                print(out[:1500])
        else:
            print("[AVISO] No se pudo consultar Git:", err or out)


def check_usb():
    heading("5. ENUMERACIÓN USB")
    if not shutil.which("termux-usb"):
        print("[FALTA] termux-usb no está disponible")
        return
    code, out, err = run_command(["termux-usb", "-l"], timeout=8)
    if code == 0:
        print(out or "La lista USB está vacía.")
    else:
        print(f"[AVISO] No se pudo enumerar USB (código {code})")
        if err:
            print(err)


def main():
    print("DIAGNÓSTICO INTEGRAL TERMUX / AIRTRACE / WIFITE3")
    print("Modo de solo lectura: no modifica proyectos ni configura redes.")
    check_tools()
    check_airtrace()
    check_termux_api()
    check_wifite()
    check_usb()
    heading("FIN DEL DIAGNÓSTICO")
    print("Revisa los avisos anteriores. Este script no ejecuta auditorías Wi-Fi.")


if __name__ == "__main__":
    main()
