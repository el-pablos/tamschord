#!/usr/bin/env bash
# Pulls main and rebuilds. The GitHub deploy key is pinned to this script
# (forced command), so a leaked key can do nothing but redeploy main.
set -euo pipefail
SRC=/opt/tamschord-src
if [ ! -d "$SRC/.git" ]; then
  git clone --depth 1 --branch main https://github.com/el-pablos/TamsChord.git "$SRC"
fi
git -C "$SRC" fetch --depth 1 origin main
git -C "$SRC" reset --hard FETCH_HEAD
echo "deploying $(git -C "$SRC" log -1 --format='%h %s')"
DOMAIN="$(cat /etc/tamschord-domain)" bash "$SRC/backend/deploy/setup.sh"
