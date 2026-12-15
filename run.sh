#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
config="${NEXTLIFE_INSTALL_FILE:-$root/install.env}"
action="${1:-up}"
case "$action" in backend|up|ps|down|check|hosts) ;; *) echo "Usage: ./run.sh [backend|up|ps|down|check|hosts]" >&2; exit 2;; esac
if [[ $# -gt 1 ]]; then echo "Use one action only." >&2; exit 2; fi
# Parse a strict, non-executable allowlist: never source the configuration.
domain='' port='' branding='' auth_domain='' seen_domain=0 seen_port=0 seen_brand=0 seen_auth=0
tls_cert='' tls_key='' tls_bind='127.0.0.1' tls_port='443' seen_cert=0 seen_key=0 seen_bind=0 seen_tls_port=0
project=nextlife-java-split http_bind=127.0.0.1 seen_project=0 seen_http_bind=0
backend_image='' frontend_image='' seen_backend_image=0 seen_frontend_image=0
while IFS= read -r line || [[ -n "$line" ]]; do
  line="${line%$'\r'}"
  case "$line" in
    ''|\#*) continue ;;
    NEXTLIFE_PROJECT_NAME=*) [[ $seen_project = 0 ]] || exit 2; project="${line#*=}"; seen_project=1 ;;
    NEXTLIFE_HTTP_BIND=*) [[ $seen_http_bind = 0 ]] || exit 2; http_bind="${line#*=}"; seen_http_bind=1 ;;
    NEXTLIFE_DOMAIN=*) [[ $seen_domain = 0 ]] || exit 2; domain="${line#*=}"; seen_domain=1 ;;
    NEXTLIFE_HTTP_PORT=*) [[ $seen_port = 0 ]] || exit 2; port="${line#*=}"; seen_port=1 ;;
    NEXTLIFE_NEXTID_DOMAIN=*) [[ $seen_auth = 0 ]] || exit 2; auth_domain="${line#*=}"; seen_auth=1 ;;
    NEXTLIFE_TLS_CERT=*) [[ $seen_cert = 0 ]] || exit 2; tls_cert="${line#*=}"; seen_cert=1 ;;
    NEXTLIFE_TLS_KEY=*) [[ $seen_key = 0 ]] || exit 2; tls_key="${line#*=}"; seen_key=1 ;;
    NEXTLIFE_TLS_BIND=*) [[ $seen_bind = 0 ]] || exit 2; tls_bind="${line#*=}"; seen_bind=1 ;;
    NEXTLIFE_TLS_PORT=*) [[ $seen_tls_port = 0 ]] || exit 2; tls_port="${line#*=}"; seen_tls_port=1 ;;
    NEXTLIFE_BACKEND_IMAGE=*) [[ $seen_backend_image = 0 ]] || exit 2; backend_image="${line#*=}"; seen_backend_image=1 ;;
    NEXTDESIGN_FRONTEND_IMAGE=*) [[ $seen_frontend_image = 0 ]] || exit 2; frontend_image="${line#*=}"; seen_frontend_image=1 ;;
    NEXTDESIGN_BRANDING=*) [[ $seen_brand = 0 ]] || exit 2; branding="${line#*=}"; seen_brand=1 ;;
    *) echo "Unknown entry in install.env" >&2; exit 2 ;;
  esac
done < "$config"
label='[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?'
[[ ${#domain} -le 253 && "$domain" =~ ^($label\.)+$label$ && "${domain##*.}" =~ [a-z] ]] || { echo "Invalid NEXTLIFE_DOMAIN" >&2; exit 2; }
[[ "$port" =~ ^[1-9][0-9]{0,4}$ && "$port" -le 65535 ]] || { echo "Invalid NEXTLIFE_HTTP_PORT" >&2; exit 2; }
[[ "$branding" =~ ^[a-z][a-z0-9-]*$ ]] || { echo "Invalid NEXTDESIGN_BRANDING" >&2; exit 2; }
if [[ $seen_auth = 0 ]]; then auth_domain="nextid.${domain#*.}"; fi
[[ ${#auth_domain} -le 253 && "$auth_domain" =~ ^($label\.)+$label$ && "${auth_domain##*.}" =~ [a-z] ]] || { echo "Invalid NEXTLIFE_NEXTID_DOMAIN" >&2; exit 2; }
if [[ $seen_cert != "$seen_key" ]]; then echo "Set both NEXTLIFE_TLS_CERT and NEXTLIFE_TLS_KEY" >&2; exit 2; fi
[[ "$tls_port" =~ ^[1-9][0-9]{0,4}$ && "$tls_port" -le 65535 ]] || { echo "Invalid NEXTLIFE_TLS_PORT" >&2; exit 2; }
if [[ $seen_cert = 1 ]]; then
  [[ "$tls_port" != "$port" ]] || { echo "HTTP and HTTPS require different ports" >&2; exit 2; }
  [[ -n "$tls_cert" && -n "$tls_key" && "$tls_cert" != *'$'* && "$tls_key" != *'$'* ]] || { echo "Invalid TLS path" >&2; exit 2; }
  config_dir="$(cd "$(dirname "$config")" && pwd)"
  [[ "$tls_cert" = /* ]] || tls_cert="$config_dir/$tls_cert"
  [[ "$tls_key" = /* ]] || tls_key="$config_dir/$tls_key"
  [[ -f "$tls_cert" && -r "$tls_cert" && -f "$tls_key" && -r "$tls_key" ]] || { echo "TLS certificate or key is not readable" >&2; exit 2; }
fi
if [[ $seen_backend_image != "$seen_frontend_image" ]]; then echo "Set both published image digests" >&2; exit 2; fi
if [[ $seen_backend_image = 1 ]]; then
  [[ "$backend_image" =~ ^ghcr\.io/human-centered-computing/nextlife-java@sha256:[a-f0-9]{64}$ ]] || { echo "Invalid NextLife GHCR image digest" >&2; exit 2; }
  [[ "$frontend_image" =~ ^ghcr\.io/human-centered-computing/nextdesign-frontend@sha256:[a-f0-9]{64}$ ]] || { echo "Invalid NextDesign GHCR image digest" >&2; exit 2; }
fi
[[ "$project" =~ ^[a-z][a-z0-9-]{0,62}$ ]] || { echo "Invalid Compose project name" >&2; exit 2; }
valid_loopback() {
  local ip=$1 octet
  [[ "$ip" =~ ^127\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})$ ]] || return 1
  for octet in "${BASH_REMATCH[@]:1}"; do
    [[ "$octet" =~ ^(0|[1-9][0-9]{0,2})$ ]] && (( 10#$octet <= 255 )) || return 1
  done
}
valid_loopback "$http_bind" || { echo "HTTP bind must use a loopback IPv4 address" >&2; exit 2; }
if [[ "$tls_bind" != 0.0.0.0 ]]; then
  valid_loopback "$tls_bind" || { echo "HTTPS bind must use a loopback IPv4 address" >&2; exit 2; }
fi
if [[ "$action" = hosts ]]; then printf '%s %s\n' "$http_bind" "$domain"; exit; fi
export NEXTLIFE_HTTP_BIND="$http_bind" NEXTLIFE_DOMAIN="$domain" NEXTLIFE_HTTP_PORT="$port" NEXTDESIGN_BRANDING="$branding"
compose=(docker compose -p "$project" --project-directory "$root" --env-file "$config" -f "$root/compose.yaml")
if [[ $seen_backend_image = 1 ]]; then
  export NEXTLIFE_BACKEND_IMAGE="$backend_image" NEXTDESIGN_FRONTEND_IMAGE="$frontend_image"
  compose+=(-f "$root/deploy/compose.registry.yaml")
  start_flags=(--no-build --pull missing)
else
  start_flags=(--build)
fi
if [[ "$action" = backend ]]; then exec "${compose[@]}" up --detach "${start_flags[@]}" nextlife; fi
if [[ $seen_backend_image = 0 ]]; then
  export NEXTDESIGN_DIR="$(cd "$root/../nextdesign" && pwd)"
  read_rev="$(git -C "$NEXTDESIGN_DIR" rev-parse --short HEAD 2>/dev/null || printf source)"
  if [[ -n "$(git -C "$NEXTDESIGN_DIR" status --porcelain --untracked-files=no 2>/dev/null || true)" ]]; then read_rev="$read_rev-local"; fi
  export NEXTDESIGN_REVISION="$read_rev"
  compose+=(-f "$NEXTDESIGN_DIR/compose.nextlife.yaml")
fi
# Only validated DNS names are interpolated. This browser-readable JSON never contains secrets.
runtime="$root/.runtime"
mkdir -p "$runtime"
tmp="$(mktemp "$runtime/portal.XXXXXX")"
trap 'rm -f "$tmp"' EXIT
printf '{"auth":{"url":"https://%s","realm":"nextlife","clientId":"nextlife-web"},"features":{"localUser":false,"nextRoleMock":false},"theme":{"provider":"nextdesign","manifestUrl":"/api/nextdesign/theme","fallbackManifestUrl":"/assets/nextdesign/theme-manifest.json"}}\n' "$auth_domain" > "$tmp"
runtime_key="$(cksum < "$tmp" | awk '{print $1 "-" $2}')"
export NEXTLIFE_RUNTIME_FILE="$runtime/portal-$runtime_key.json"
if [[ ! -f "$NEXTLIFE_RUNTIME_FILE" ]] || ! cmp -s "$tmp" "$NEXTLIFE_RUNTIME_FILE"; then
  mv -f "$tmp" "$NEXTLIFE_RUNTIME_FILE"
fi
compose+=(-f "$root/deploy/compose.edge.yaml" -f "$root/deploy/compose.portal-runtime.yaml")
site_url="http://$domain:$port/"
if [[ $seen_cert = 1 ]]; then
  export NEXTLIFE_TLS_CERT="$tls_cert" NEXTLIFE_TLS_KEY="$tls_key" NEXTLIFE_TLS_BIND="$tls_bind" NEXTLIFE_TLS_PORT="$tls_port"
  compose+=(-f "$root/deploy/compose.tls.yaml")
  if [[ "$tls_port" = 443 ]]; then site_url="https://$domain/"; else site_url="https://$domain:$tls_port/"; fi
fi
case "$action" in
  up) "${compose[@]}" up --detach "${start_flags[@]}" --wait --wait-timeout 60; printf 'NextLife: %s\n' "$site_url" ;;
  ps) "${compose[@]}" ps ;;
  down) "${compose[@]}" stop ;;
  check) "${compose[@]}" config --quiet ;;
esac
