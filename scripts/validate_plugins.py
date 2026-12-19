#!/usr/bin/env python3
"""Validate Dolphy plugins one by one for schema, syntax, English status, and OmniShizuku compatibility."""

import argparse
import ast
import json
import sys
from pathlib import Path


def count_cyrillic(text: str) -> int:
    return sum(1 for c in text if "\u0400" <= c <= "\u04ff")


def analyze_plugin(entry: dict, repo_root: Path) -> dict:
    plugin_id = str(entry.get("id", ""))
    name = str(entry.get("name", "")).strip()
    rel_file = str(entry.get("file", "")).strip()
    desc = entry.get("description")
    en_desc = desc.get("en", "").strip() if isinstance(desc, dict) else (str(desc).strip() if desc else "")

    result = {
        "id": plugin_id,
        "name": name,
        "file": rel_file,
        "exists": False,
        "has_english_desc": bool(en_desc),
        "syntax_ok": None,
        "syntax_error": None,
        "cyrillic_chars": 0,
        "uses_shizuku": False,
        "has_omnishizuku": False,
        "omnishizuku_status": "N/A",
        "status": "PASS",
    }

    if not name or not rel_file:
        result["status"] = "FAIL"
        result["syntax_error"] = "Missing required 'name' or 'file' in index.json"
        return result

    full_path = repo_root / rel_file
    if not full_path.is_file():
        result["status"] = "FAIL"
        result["syntax_error"] = f"Referenced file not found: {rel_file}"
        return result

    result["exists"] = True
    raw = full_path.read_bytes()
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError:
        result["syntax_ok"] = None
        result["status"] = "WARN"
        result["syntax_error"] = "Binary/non-UTF-8 plugin file (skipped AST check)"
        return result

    result["cyrillic_chars"] = count_cyrillic(text)
    lower = text.lower()
    result["uses_shizuku"] = "shizuku" in lower
    result["has_omnishizuku"] = "omnishizuku" in lower or "com.krishna.omnishizuku" in lower

    if result["uses_shizuku"] and result["has_omnishizuku"]:
        result["omnishizuku_status"] = "SUPPORTED"
    elif result["uses_shizuku"]:
        result["omnishizuku_status"] = "SHIZUKU_ONLY"
    else:
        result["omnishizuku_status"] = "NO_SHIZUKU"

    try:
        ast.parse(text, filename=rel_file)
        result["syntax_ok"] = True
    except SyntaxError as exc:
        result["syntax_ok"] = False
        result["syntax_error"] = f"{exc.msg} (line {exc.lineno})"
        result["status"] = "FAIL"

    if not result["has_english_desc"] and result["status"] == "PASS":
        result["status"] = "WARN"

    return result


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Dolphy plugins one by one.")
    parser.add_argument("--index", default="index.json", help="Path to index.json")
    parser.add_argument("--report", default="plugin_report.json", help="Output JSON report path")
    parser.add_argument("--markdown", default="", help="Optional Markdown summary output path")
    args = parser.parse_args()

    repo_root = Path(".").resolve()
    index_path = repo_root / args.index
    data = json.loads(index_path.read_text(encoding="utf-8"))
    plugins = data.get("plugins", [])

    results = [analyze_plugin(entry, repo_root) for entry in plugins]
    passed = sum(1 for r in results if r["status"] == "PASS")
    warned = sum(1 for r in results if r["status"] == "WARN")
    failed = sum(1 for r in results if r["status"] == "FAIL")
    non_en = sum(1 for r in results if r["cyrillic_chars"] > 0)
    omni_supported = sum(1 for r in results if r["omnishizuku_status"] == "SUPPORTED")
    shizuku_only = sum(1 for r in results if r["omnishizuku_status"] == "SHIZUKU_ONLY")

    report = {
        "total": len(results),
        "passed": passed,
        "warned": warned,
        "failed": failed,
        "needs_english_translation": non_en,
        "omnishizuku_supported": omni_supported,
        "shizuku_only_needs_fallback": shizuku_only,
        "plugins": results,
    }
    Path(args.report).write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    lines = [
        "## Dolphy Plugin Compatibility & Validation Report",
        "",
        f"- **Total plugins:** {len(results)}",
        f"- **Syntax/Schema PASS:** {passed} | **WARN:** {warned} | **FAIL:** {failed}",
        f"- **Contains Cyrillic:** {non_en}",
        f"- **OmniShizuku explicit support:** {omni_supported} | **Shizuku-only (needs OmniShizuku fallback):** {shizuku_only}",
        "",
        "| ID | Plugin | Status | AST | Cyrillic | Shizuku | OmniShizuku | Support Status | Notes |",
        "| --- | --- | --- | --- | ---: | :---: | :---: | --- | --- |",
    ]
    for r in results:
        ast_label = "OK" if r["syntax_ok"] is True else ("ERR" if r["syntax_ok"] is False else "SKIP")
        note = r["syntax_error"] or ""
        lines.append(
            f"| {r['id']} | {r['name']} | {r['status']} | {ast_label} | {r['cyrillic_chars']} | "
            f"{'Yes' if r['uses_shizuku'] else 'No'} | {'Yes' if r['has_omnishizuku'] else 'No'} | "
            f"{r['omnishizuku_status']} | {note} |"
        )
    md = "\n".join(lines) + "\n"
    if args.markdown:
        Path(args.markdown).write_text(md, encoding="utf-8")
    print(md)

    return 1 if failed > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
