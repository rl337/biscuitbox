#!/usr/bin/env bash
# Project checks for BiscuitBox SVG Skin Pack v1 integration.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

export PATH="${HOME}/.local/bin:${PATH}"

echo "==> ruff (skins + tests)"
python3 -m ruff check src/biscuitbox tests

echo "==> pytest"
python3 -m pytest -q

echo "==> all checks passed"
