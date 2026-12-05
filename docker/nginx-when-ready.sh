#!/bin/sh

ready() {
    curl -sf -m 3 -o /dev/null http://127.0.0.1:8000/api/health &&
        curl -sf -m 3 -o /dev/null -I http://127.0.0.1:3000/
}

echo "[nginx] waiting for backend and frontend before accepting traffic"
until ready; do
    sleep 1
done
echo "[nginx] services ready; starting nginx"
exec /usr/sbin/nginx -g "daemon off;"
