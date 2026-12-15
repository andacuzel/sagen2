#!/usr/bin/env bash
# Pings IndexNow (Bing, Yandex, Seznam, Naver …) with every URL in the live sitemap.
# Usage: scripts/indexnow.sh            → submit all sitemap URLs
#        scripts/indexnow.sh URL [URL…] → submit only these URLs
# The key is public by design; it must match https://sagen2.com/$KEY.txt
set -euo pipefail
HOST="sagen2.com"
KEY="200dc90f83d0ef5373c4c5681debdfac"
KEY_LOCATION="https://$HOST/$KEY.txt"

if [ "$#" -gt 0 ]; then
  URLS=("$@")
else
  URLS=()
  while IFS= read -r u; do URLS+=("$u"); done < <(curl -fsS "https://$HOST/sitemap.xml" | grep -o '<loc>[^<]*</loc>' | sed -e 's/<loc>//' -e 's#</loc>##')
fi
[ "${#URLS[@]}" -gt 0 ] || { echo "No URLs found" >&2; exit 1; }

# Sanity check: the key file must be live before IndexNow will accept anything.
live_key=$(curl -fsS "$KEY_LOCATION" || true)
[ "$live_key" = "$KEY" ] || { echo "Key file not live at $KEY_LOCATION" >&2; exit 1; }

list=$(printf '"%s",' "${URLS[@]}"); list="[${list%,}]"
body="{\"host\":\"$HOST\",\"key\":\"$KEY\",\"keyLocation\":\"$KEY_LOCATION\",\"urlList\":$list}"
echo "Submitting ${#URLS[@]} URL(s) to IndexNow…"
status=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "https://api.indexnow.org/indexnow" \
  -H 'Content-Type: application/json; charset=utf-8' --data "$body")
echo "IndexNow HTTP $status (200/202 = accepted)"
[ "$status" = "200" ] || [ "$status" = "202" ]
