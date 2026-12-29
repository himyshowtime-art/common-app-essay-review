#!/bin/sh
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then
  exec python3 app.py
else
  printf '请从 python.org 安装 Python 3.9 或更新版本，然后重新打开。\n'
  read -r answer
fi
