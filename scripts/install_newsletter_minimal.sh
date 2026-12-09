#!/bin/bash
# Update only private newsletter scripts, preserving the approved banner, credentials and cron.
set -euo pipefail
umask 077
cd "$HOME/.cafecomia"
DEST="$PWD"
REL="$(grep -oE '\.venv-dose(-[A-Za-z0-9]+)?/bin/python3?' daily.sh | head -n 1 || true)"
test -n "$REL" || { echo 'Ambiente Python da newsletter não localizado.'; exit 1; }
PY="$DEST/$REL"
"$PY" -c 'from PIL import Image'
test -s dose-banner.jpg
test -s send_contacts.py
exec 9>"$DEST/daily.lock"
flock -w 120 9
STAGE="$(mktemp -d "$DEST/.newsletter-update-XXXXXXXX")"
trap 'rm -rf -- "$STAGE"' EXIT
REV="${1:?Informe o SHA da revisão}"
[[ "$REV" =~ ^[a-f0-9]{40}$ ]] || { echo "SHA inválido"; exit 1; }
BASE="https://raw.githubusercontent.com/lovacademy/cafe-com-ia/$REV/scripts"
for name in send_daily.py edition_images.py test_newsletter_minimal.py; do curl -fsSL "$BASE/$name" -o "$STAGE/$name"; done
cp "$DEST/send_contacts.py" "$STAGE/"
(cd "$STAGE"; "$PY" -m unittest discover -p test_newsletter_minimal.py)
BACKUP="$DEST/newsletter-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP"
cp "$DEST/"{send_daily.py,edition_images.py} "$BACKUP/"
for name in send_daily.py edition_images.py; do install -m 600 "$STAGE/$name" "$DEST/$name"; done
echo "Template atualizado. Banner, cron e credenciais preservados. Backup: $BACKUP"
echo 'Nenhum e-mail enviado pelo instalador.'
