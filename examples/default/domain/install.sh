#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "First run: bash install.sh STATE [--ca-file TEST_CA_PEM] --cert FULLCHAIN --key KEY [--domain DOMAIN] [--listen-ip IP]" >&2
  echo "Resume:    bash install.sh STATE [--ca-file TEST_CA_PEM]" >&2
  exit 2
}
[[ $# -ge 1 ]] || usage
for cmd in docker curl python3; do command -v "$cmd" >/dev/null || { echo "Missing: $cmd" >&2; exit 1; }; done
here=$(cd -- "$(dirname -- "$0")" && pwd -P)
state=$1
shift
ca_file=
if [[ ${1:-} == "--ca-file" ]]; then
  [[ $# -ge 2 && -f "$2" ]] || usage
  ca_file=$2
  shift 2
fi
if [[ $# -gt 0 ]]; then
  python3 "$here/prepare.py" --state "$state" "$@"
elif [[ ! -f "$state/compose.env" ]]; then
  usage
fi
state=$(cd -- "$state" && pwd -P)
curl_https() {
  if [[ -n "$ca_file" ]]; then
    curl --cacert "$ca_file" "$@"
  else
    curl "$@"
  fi
}
unset NEXTLIFE_DOMAIN NEXTLIFE_LISTEN_IP NEXTLIFE_STATE_ID NEXTLIFE_DB_PASSWORD
unset NEXTLIFE_ADMIN_PASSWORD NEXTLIFE_VIEWER_PASSWORD
arch=$(docker version --format '{{.Server.Os}}/{{.Server.Arch}}')
case "$arch" in linux/amd64|linux/x86_64) ;; *) echo "Requires a linux/amd64 Docker server." >&2; exit 1;; esac
docker compose version >/dev/null
project=${NEXTLIFE_SETUP_PROJECT:-hc-nextlife-domain}
case "$project" in
  hc-nextlife|hc-nextlife-domain) ;;
  *) echo "Unsupported NextLife Compose project name." >&2; exit 2 ;;
esac
config="$state/compose.env"
state_id=$(sed -n 's/^NEXTLIFE_STATE_ID=//p' "$config")
domain=$(sed -n 's/^NEXTLIFE_DOMAIN=//p' "$config")
bind=$(sed -n 's/^NEXTLIFE_LISTEN_IP=//p' "$config")
[[ "$state_id" =~ ^[0-9a-f]{32}$ ]] || { echo "Invalid private Compose bundle." >&2; exit 1; }
[[ "$domain" =~ ^[a-z0-9.-]+$ && "$bind" =~ ^[0-9.]+$ ]] || { echo "Invalid generated host settings." >&2; exit 1; }
if [[ "$bind" != "127.0.0.1" ]]; then
  python3 - "$domain" <<'PY'
import socket
import sys

for prefix in ("nextlife", "nextid"):
    host = f"{prefix}.{sys.argv[1]}"
    try:
        addresses = socket.gethostbyname_ex(host)[2]
    except socket.gaierror:
        addresses = []
    if not addresses:
        raise SystemExit(f"DNS prerequisite not met: {host} has no IPv4 address.")
PY
fi
if docker volume ls --format '{{.Name}}' | grep -Fxq "${project}_identity_data"; then
  owner=$(docker volume inspect --format '{{ index .Labels "org.nextlife.state" }}' "${project}_identity_data")
  [[ "$owner" == "$state_id" ]] || { echo "Existing project volume has different settings. Use its original bundle; no changes made." >&2; exit 1; }
fi
compose=(docker compose -p "$project" --env-file "$config" -f "$state/compose.yaml")
"${compose[@]}" config --quiet
"${compose[@]}" pull
"${compose[@]}" up -d --no-build --pull never --wait --wait-timeout 150
if [[ "$bind" == "0.0.0.0" ]]; then bind=127.0.0.1; fi
portal="nextlife.$domain"
identity="nextid.$domain"
issuer="https://$identity/realms/nextlife-local"

for ((attempt=0;attempt<30;attempt++)); do
  if curl_https -fsS --noproxy '*' --max-time 4 --resolve "$portal:443:$bind" "https://$portal/health" 2>/dev/null | grep -qx ok &&
     curl_https -fsS --noproxy '*' --max-time 4 --resolve "$identity:443:$bind" "$issuer/.well-known/openid-configuration" 2>/dev/null |
         python3 -c 'import json,sys
try: sys.exit(json.load(sys.stdin).get("issuer") != sys.argv[1])
except (ValueError, AttributeError): sys.exit(1)' "$issuer"; then
    printf '%s\n' "HTTPS portal and NextID issuer verified locally: https://$portal"
    printf '%s\n' "Next: verify browser sign-in and sign-out; DNS is not verified by this check."
    exit 0
  fi
  sleep 2
done
echo "HTTPS smoke check did not pass. No cleanup or data removal performed." >&2
exit 1
