#!/usr/bin/env bash
# Chạy web và API trên Linux. Dùng ./dev.sh setup nếu chỉ muốn cài đặt.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

mode=${1:-start}
if [[ $mode != start && $mode != setup ]]; then
    echo "Cách dùng: ./dev.sh [start|setup]" >&2
    exit 1
fi

for tool in docker node npm; do
    command -v "$tool" >/dev/null || { echo "Chưa cài $tool. Xem README.md." >&2; exit 1; }
done
docker compose up -d --wait

(
    cd backend
    python=.venv-linux/bin/python
    if [[ ! -x $python ]]; then
        if command -v uv >/dev/null; then
            uv venv --python 3.12 .venv-linux
        elif command -v python3.12 >/dev/null; then
            python3.12 -m venv .venv-linux
        else
            echo "Cần uv hoặc Python 3.12 có venv. Xem README.md." >&2
            exit 1
        fi
    fi
    if [[ $mode == setup || requirements.txt -nt .venv-linux/.installed ]]; then
        if command -v uv >/dev/null; then
            uv pip install --python "$python" -r requirements.txt
        else
            "$python" -m pip install -r requirements.txt
        fi
        touch .venv-linux/.installed
    fi
    "$python" -m app.init_dev
)

(
    cd frontend
    if [[ $mode == setup || ! -x node_modules/.bin/vite || package-lock.json -nt node_modules/.package-lock.json ]]; then
        npm ci
    fi
    [[ -f .env ]] || cp .env.example .env
)

if [[ $mode == setup ]]; then
    exit 0
fi

# Theo dõi trực tiếp hai tiến trình để Ctrl+C hoặc lỗi ở một bên dừng cả hai.
(cd backend && exec .venv-linux/bin/python -m uvicorn app.main:app --host "${API_HOST:-127.0.0.1}" --port 8010 --reload --reload-dir app) &
api=$!
(cd frontend && exec node_modules/.bin/vite --port 5173 --strictPort) &
web=$!
cleanup() {
    kill "$api" "$web" 2>/dev/null || true
    wait || true
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
wait -n
