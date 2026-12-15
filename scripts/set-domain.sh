#!/usr/bin/env bash
# Usage: scripts/set-domain.sh <domain | https://full-url>
#
#   scripts/set-domain.sh example.pl                      -> siteUrl https://example.pl, writes CNAME
#   scripts/set-domain.sh https://user.github.io/portfolio -> siteUrl only, no CNAME (subpath hosting)
#
# Replaces the current siteUrl (read from main.js) in every file that uses it.
# Safe to run repeatedly: running it again with the same value changes nothing.
set -euo pipefail

cd "$(dirname "$0")/.."

arg="${1:-}"
if [[ -z "$arg" ]]; then
  echo "Usage: $0 <domain | https://full-url>" >&2
  exit 1
fi

if [[ "$arg" =~ ^https?:// ]]; then
  url="${arg%/}"
  domain=""
else
  domain="${arg#http://}"; domain="${domain#https://}"; domain="${domain%/}"
  if [[ ! "$domain" =~ ^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}$ ]]; then
    echo "Not a valid domain: $domain" >&2
    exit 1
  fi
  url="https://$domain"
fi

old="$(grep -oE 'siteUrl: *"[^"]*"' main.js | head -n1 | sed -E 's/.*"([^"]*)"/\1/')"
if [[ -z "$old" ]]; then
  echo "Could not find siteUrl in main.js" >&2
  exit 1
fi

if [[ "$old" == "$url" ]]; then
  echo "siteUrl is already $url"
else
  for f in main.js index.html 404.html sitemap.xml robots.txt; do
    [[ -f "$f" ]] || continue
    # '|' as sed delimiter; escape regex chars of the old value
    esc_old="$(printf '%s' "$old" | sed -e 's/[][\.*^$|/]/\\&/g')"
    esc_new="$(printf '%s' "$url" | sed -e 's/[&|\\]/\\&/g')"
    sed -i.bak -e "s|${esc_old}|${esc_new}|g" "$f"
    rm -f "$f.bak"
  done
  echo "siteUrl: $old -> $url"
fi

if [[ -n "$domain" ]]; then
  printf '%s\n' "$domain" > CNAME
  echo "CNAME written: $domain"
fi
