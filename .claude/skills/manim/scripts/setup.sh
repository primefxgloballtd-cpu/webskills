#!/usr/bin/env bash
# Installs Manim Community in its own virtual environment. Safe to run again.
#   setup.sh           Manim plus Typst (text, shapes, charts, formulas)
#   setup.sh --latex   also installs LaTeX, for Tex / MathTex
# MANIM_VENV changes the location, MANIM_VERSION the version.
set -euo pipefail

VENV="${MANIM_VENV:-$HOME/.venvs/manim}"
VERSION="${MANIM_VERSION:-0.22.1}"
LATEX=0
case "${1:-}" in
  "") ;;
  --latex) LATEX=1 ;;
  *) echo "Usage: setup.sh [--latex]" >&2; exit 2 ;;
esac

SUDO=""
[ "$(id -u)" -eq 0 ] || SUDO="sudo"

if [ "$(uname -s)" = Linux ]; then
  PKGS=()
  # manimpango and pycairo have no Linux wheels, so pip compiles them.
  if ! pkg-config --exists cairo pangocairo 2>/dev/null || ! command -v cc >/dev/null; then
    PKGS+=(build-essential pkg-config python3-dev libcairo2-dev libpango1.0-dev)
  fi
  if [ "$LATEX" = 1 ] && ! { command -v latex && command -v dvisvgm; } >/dev/null; then
    PKGS+=(texlive-latex-base texlive-latex-extra cm-super dvisvgm)
  fi
  if [ "${#PKGS[@]}" -gt 0 ]; then
    command -v apt-get >/dev/null || { echo "No apt-get here. Install the equivalents of: ${PKGS[*]}" >&2; exit 1; }
    $SUDO apt-get update -qq
    $SUDO env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "${PKGS[@]}" >/dev/null
  fi
elif [ "$(uname -s)" = Darwin ]; then
  brew install cairo pango pkg-config
  [ "$LATEX" = 0 ] || echo "On macOS, install LaTeX yourself from https://www.tug.org/mactex/" >&2
else
  echo "On Windows, follow https://docs.manim.community/en/stable/installation/uv.html" >&2
  exit 1
fi

if command -v uv >/dev/null; then
  [ -x "$VENV/bin/python" ] || uv venv -q --python '>=3.11' "$VENV"
  uv pip install -q --python "$VENV/bin/python" "manim[typst]==$VERSION"
else
  [ -x "$VENV/bin/python" ] || python3 -m venv "$VENV"
  "$VENV/bin/python" -m pip install -q "manim[typst]==$VERSION"
fi

"$VENV/bin/manim" --version 2>/dev/null
echo "Run it with: $VENV/bin/manim"
