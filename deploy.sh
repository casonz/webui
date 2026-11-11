#!/bin/bash
# Static-site adaptation of deploy-project/assets/deploy-template.sh.
# Build → verify → back up → rsync → HTTP health check.
set -euo pipefail
cd "$(dirname "$0")"
test -f .env.deploy || { echo '.env.deploy not found'; exit 1; }
set -a
source .env.deploy
set +a
for required in DEPLOY_HOST DEPLOY_USER DEPLOY_PORT DEPLOY_PATH SERVER_HOSTNAME URL_PREFIX APP_PORT; do
    test -n "${!required:-}" || { echo "$required is required"; exit 1; }
done
case "$DEPLOY_PATH" in
    /|/home|/data|/var|*..*) echo 'Unsafe DEPLOY_PATH'; exit 1 ;;
esac
[[ "$DEPLOY_PATH" =~ ^(/[a-zA-Z0-9_-]+){3,}$ ]] || { echo 'Invalid deployment path'; exit 1; }
[[ "$URL_PREFIX" =~ ^/[a-zA-Z0-9_-]+$ ]] || { echo 'Invalid URL prefix'; exit 1; }
[[ "$DEPLOY_HOST" =~ ^[a-zA-Z0-9.-]+$ && "$SERVER_HOSTNAME" =~ ^[a-zA-Z0-9.-]+$ && "$DEPLOY_USER" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 1
[[ "$DEPLOY_PORT" =~ ^[0-9]+$ && "$APP_PORT" =~ ^[0-9]+$ ]] || exit 1
SSH_OPTS=(-o BatchMode=yes -o ConnectTimeout=10 -o ServerAliveInterval=15 -p "$DEPLOY_PORT")
SSH_TARGET="${DEPLOY_USER}@${DEPLOY_HOST}"
printf 'Target: %s:%s %s\nURL: https://%s%s/\nDatabase migration: none\n' "$DEPLOY_HOST" "$DEPLOY_PORT" "$DEPLOY_PATH" "$SERVER_HOSTNAME" "$URL_PREFIX"
unset DATABASE_PATH
npm run build
npm run check
if [[ "${1:-}" != --yes ]]; then
    read -r -p 'Deploy these static files to the target above? [yes/no] ' answer
    [[ "$answer" == yes ]] || exit 1
fi

# Preserve the complete previous static release before syncing.
ssh "${SSH_OPTS[@]}" "$SSH_TARGET" "DEPLOY_PATH='$DEPLOY_PATH'" bash <<'BACKUP'
set -eu
if [ -e "$DEPLOY_PATH" ] && [ ! -f "$DEPLOY_PATH/index.html" ] &&
   { [ ! -d "$DEPLOY_PATH" ] || [ -n "$(find "$DEPLOY_PATH" -mindepth 1 -maxdepth 1 -print -quit)" ]; }; then
    echo 'Refusing to overwrite an unrecognized deployment directory'; exit 1
fi
if [ -f "$DEPLOY_PATH/index.html" ]; then
    backup="${DEPLOY_PATH}.backup.$(date +%Y%m%d_%H%M%S)"
    cp -a "$DEPLOY_PATH" "$backup"
    test -f "$backup/index.html"
    echo "Backup: $backup"
fi
mkdir -p "$DEPLOY_PATH"
BACKUP
rsync -az --delete --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r \
    -e "ssh -o BatchMode=yes -o ServerAliveInterval=15 -p $DEPLOY_PORT" \
    dist/ "${SSH_TARGET}:${DEPLOY_PATH}/"
ssh "${SSH_OPTS[@]}" "$SSH_TARGET" "SERVER_HOSTNAME='$SERVER_HOSTNAME' URL_PREFIX='$URL_PREFIX'" bash <<'HEALTH'
set -eu
nginx -t
for page in / /react-guide.html /examples/report.html /examples/hub.html /examples/tool.html /system/tokens.css /system/web.js /app.js; do
    code=$(curl -sS -o /dev/null -w '%{http_code}' -H "Host: $SERVER_HOSTNAME" "http://127.0.0.1${URL_PREFIX}${page}")
    printf '%s %s\n' "$code" "${URL_PREFIX}${page}"
    test "$code" = 200
done
HEALTH
git rev-parse HEAD > .last-deploy-hash
printf 'Deployed: https://%s%s/\n' "$SERVER_HOSTNAME" "$URL_PREFIX"
