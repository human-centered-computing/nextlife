#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
config="${NEXTLIFE_INSTALL_FILE:-$root/install.env}"
action="${1:-up}"
case "$action" in backend|up|ps|down|check|hosts) ;; *) echo "Usage: ./run.sh [backend|up|ps|down|check|hosts]" >&2; exit 2;; esac
if [[ $# -gt 1 ]]; then echo "Use one action only." >&2; exit 2; fi
# Parse a strict, non-executable allowlist: never source the configuration.
domain='' port='' branding='' seen_domain=0 seen_port=0 seen_brand=0
while IFS= read -r line || [[ -n "$line" ]]; do
  line="${line%$'\r'}"
  case "$line" in
    ''|\#*) continue ;;
    NEXTLIFE_DOMAIN=*) [[ $seen_domain = 0 ]] || exit 2; domain="${line#*=}"; seen_domain=1 ;;
    NEXTLIFE_HTTP_PORT=*) [[ $seen_port = 0 ]] || exit 2; port="${line#*=}"; seen_port=1 ;;
    NEXTDESIGN_BRANDING=*) [[ $seen_brand = 0 ]] || exit 2; branding="${line#*=}"; seen_brand=1 ;;
    *) echo "Unknown entry in install.env" >&2; exit 2 ;;
  esac
done < "$config"
label='[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?'
[[ ${#domain} -le 253 && "$domain" =~ ^($label\.)+$label$ && "${domain##*.}" =~ [a-z] ]] || { echo "Invalid NEXTLIFE_DOMAIN" >&2; exit 2; }
[[ "$port" =~ ^[1-9][0-9]{0,4}$ && "$port" -le 65535 ]] || { echo "Invalid NEXTLIFE_HTTP_PORT" >&2; exit 2; }
[[ "$branding" =~ ^[a-z][a-z0-9-]*$ ]] || { echo "Invalid NEXTDESIGN_BRANDING" >&2; exit 2; }
if [[ "$action" = hosts ]]; then printf '127.0.0.1 %s\n' "$domain"; exit; fi
export NEXTLIFE_DOMAIN="$domain" NEXTLIFE_HTTP_PORT="$port" NEXTDESIGN_BRANDING="$branding"
compose=(docker compose -p nextlife-java-split --project-directory "$root" --env-file "$config" -f "$root/compose.yaml")
if [[ "$action" = backend ]]; then exec "${compose[@]}" up --detach --build nextlife; fi
export NEXTDESIGN_DIR="$(cd "$root/../nextdesign" && pwd)"
read_rev="$(git -C "$NEXTDESIGN_DIR" rev-parse --short HEAD 2>/dev/null || printf source)"
if [[ -n "$(git -C "$NEXTDESIGN_DIR" status --porcelain --untracked-files=normal 2>/dev/null || true)" ]]; then read_rev="$read_rev-local"; fi
export NEXTDESIGN_REVISION="$read_rev"
compose+=(-f "$NEXTDESIGN_DIR/compose.nextlife.yaml" -f "$root/deploy/compose.edge.yaml")
case "$action" in
  up) "${compose[@]}" up --detach --build; printf 'NextLife: http://%s:%s/\n' "$domain" "$port" ;;
  ps) "${compose[@]}" ps ;;
  down) "${compose[@]}" stop ;;
  check) "${compose[@]}" config --quiet ;;
esac
