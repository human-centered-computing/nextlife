#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
project=hc-nextlife-clean
if [[ $# -ne 0 ]]; then
  [[ $# -eq 2 && "$1" == --project ]] || { echo 'Usage: install.sh [--project hc-nextlife-clean-SUFFIX]' >&2; exit 1; }
  [[ "$2" =~ ^hc-nextlife-clean-[a-z0-9][a-z0-9-]{0,23}$ ]] || { echo 'Invalid isolated project name.' >&2; exit 1; }
  project=$2
fi
state_dir=".runtime/$project"
env_file="$state_dir/local.env"
for tool in docker openssl curl; do command -v "$tool" >/dev/null || { echo "Missing: $tool" >&2; exit 1; }; done
arch=$(docker version --format '{{.Server.Os}}/{{.Server.Arch}}')
case "$arch" in linux/amd64|linux/x86_64) ;; *) echo "This pilot requires an amd64 Docker server (found $arch)." >&2; exit 1;; esac
docker compose version >/dev/null
unset NEXTLIFE_DB_PASSWORD NEXTLIFE_ADMIN_PASSWORD NEXTLIFE_VIEWER_PASSWORD
umask 077
[[ ! -L .runtime && ! -L "$state_dir" && ! -L "$env_file" ]] || { echo 'Refusing symlinked state.' >&2; exit 1; }
mkdir -p "$state_dir"
if [[ ! -f "$env_file" ]]; then
  existing=$(docker volume ls --quiet --filter "label=com.docker.compose.project=$project")
  containers=$(docker ps -aq --filter "label=com.docker.compose.project=$project")
  [[ -z "$existing" && -z "$containers" ]] || { echo 'The project already has state. Keep its original configuration; no changes made.' >&2; exit 1; }
  tmp=$(mktemp "$state_dir/bootstrap.XXXXXXXX")
  trap 'rm -f -- "$tmp"' EXIT
  {
    printf 'NEXTLIFE_DB_PASSWORD=%s\n' "$(openssl rand -hex 24)"
    printf 'NEXTLIFE_ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 24)"
    printf 'NEXTLIFE_VIEWER_PASSWORD=%s\n' "$(openssl rand -hex 24)"
  } > "$tmp"
  if ! ln "$tmp" "$env_file"; then echo 'Another prepare started; retry.' >&2; exit 1; fi
  rm -- "$tmp"
  trap - EXIT
fi
compose=(docker compose -p "$project" --env-file "$env_file" -f compose.yaml)
"${compose[@]}" config --quiet
"${compose[@]}" pull
"${compose[@]}" up -d --no-build --pull never --wait --wait-timeout 150
for ((attempt=0;attempt<30;attempt++)); do
  if curl -fsS --max-time 4 http://127.0.0.1:18780/health | grep -qx ok &&
    curl -fsS --max-time 4 http://127.0.0.1:18781/realms/nextlife-local/.well-known/openid-configuration |
      grep -Fq '"issuer":"http://127.0.0.1:18781/realms/nextlife-local"'; then
    echo 'HTTP checks passed. Portal: http://127.0.0.1:18780/'
    printf 'For browser acceptance use nextlife-local-viewer; its generated password is in %s. Do not share the file.\n' "$env_file"
    exit 0
  fi
  sleep 2
done
echo 'NextLife or NextID failed its HTTP smoke check; no cleanup performed.' >&2
exit 1
