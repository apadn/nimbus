#!/bin/sh
set -e

PORT="${PORT:-8686}"
DOWNLOAD_DIR="${DOWNLOAD_DIR:-/downloads}"
CONFIG_DIR="${CONFIG_DIR:-/config}"
# rpc-listen-all defaults to true so mapped port 6800 is reachable from the LAN;
# access is still gated by the rpc secret. Set it to false to bind loopback only.
RPC_LISTEN_ALL="${ARIA2_RPC_LISTEN_ALL:-true}"

mkdir -p "$DOWNLOAD_DIR" "$CONFIG_DIR"
[ -f "$CONFIG_DIR/aria2.session" ] || : > "$CONFIG_DIR/aria2.session"

# Finished downloads are moved here when COMPLETED_DIR is set.
# Relative paths are resolved against DOWNLOAD_DIR.
COMPLETED_DIR_RAW="${COMPLETED_DIR:-}"
if [ -n "$COMPLETED_DIR_RAW" ]; then
  case "$COMPLETED_DIR_RAW" in
    /*) COMPLETED_DIR="$COMPLETED_DIR_RAW" ;;
    *) COMPLETED_DIR="$DOWNLOAD_DIR/$COMPLETED_DIR_RAW" ;;
  esac
  mkdir -p "$COMPLETED_DIR"
  ON_COMPLETE=/usr/local/bin/on-complete.cjs
  echo "finished downloads move to $COMPLETED_DIR"
else
  COMPLETED_DIR=""
  ON_COMPLETE=""
fi
export COMPLETED_DIR

# Aria2 RPC secret: env wins, otherwise generate once and persist.
if [ -n "$ARIA2_SECRET" ]; then
  SECRET="$ARIA2_SECRET"
else
  if [ ! -s "$CONFIG_DIR/aria2.secret" ]; then
    head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n' > "$CONFIG_DIR/aria2.secret"
  fi
  SECRET="$(cat "$CONFIG_DIR/aria2.secret")"
fi
export ARIA2_SECRET="$SECRET"

sed -e "s|__SECRET__|$SECRET|g" \
    -e "s|__DOWNLOAD_DIR__|$DOWNLOAD_DIR|g" \
    -e "s|__CONFIG_DIR__|$CONFIG_DIR|g" \
    -e "s|__RPC_LISTEN_ALL__|$RPC_LISTEN_ALL|g" \
    -e "s|__ON_COMPLETE__|$ON_COMPLETE|g" \
    /etc/aria2/aria2.conf.tpl > "$CONFIG_DIR/aria2.conf"

# drop the hook line entirely when the feature is off
[ -n "$ON_COMPLETE" ] || sed -i '/^on-download-complete=$/d' "$CONFIG_DIR/aria2.conf"

RUNAS=""
if [ -n "$PUID" ] && [ -n "$PGID" ]; then
  addgroup -g "$PGID" -S media 2>/dev/null || true
  adduser -u "$PUID" -G media -S -H -s /sbin/nologin media 2>/dev/null || true
  chown -R "$PUID:$PGID" "$DOWNLOAD_DIR" "$CONFIG_DIR"
  [ -z "$COMPLETED_DIR" ] || chown -R "$PUID:$PGID" "$COMPLETED_DIR"
  RUNAS="su-exec $PUID:$PGID"
fi

# shellcheck disable=SC2086
$RUNAS aria2c --conf-path="$CONFIG_DIR/aria2.conf" --daemon=false &
ARIA2_PID=$!

i=0
while [ $i -lt 60 ]; do
  if ! kill -0 "$ARIA2_PID" 2>/dev/null; then
    echo "aria2 exited during startup, see $CONFIG_DIR/aria2.log" >&2
    exit 1
  fi
  if wget -qO- --post-data="{\"jsonrpc\":\"2.0\",\"id\":\"1\",\"method\":\"aria2.getVersion\",\"params\":[\"token:$SECRET\"]}" \
      --header="Content-Type: application/json" http://127.0.0.1:6800/jsonrpc >/dev/null 2>&1; then
    break
  fi
  i=$((i + 1))
  sleep 0.25
done

# shellcheck disable=SC2086
$RUNAS node /app/server/index.js &
APP_PID=$!

shutdown() {
  kill -TERM "$APP_PID" 2>/dev/null || true
  kill -TERM "$ARIA2_PID" 2>/dev/null || true
  wait "$APP_PID" 2>/dev/null || true
  wait "$ARIA2_PID" 2>/dev/null || true
  exit 0
}
trap shutdown TERM INT

wait "$APP_PID" || true
shutdown
