#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -f "$tmp/config" "$tmp/cert.pem" "$tmp/key.pem"; rmdir "$tmp"' EXIT
write() {
  printf 'NEXTLIFE_DOMAIN=%s\nNEXTLIFE_HTTP_PORT=%s\nNEXTDESIGN_BRANDING=harran\n' "$1" "$2" > "$tmp/config"
}
check() { NEXTLIFE_INSTALL_FILE="$tmp/config" "$root/run.sh" hosts; }
write demo.nextlife.test 18088
test "$(check)" = '127.0.0.1 demo.nextlife.test'
for invalid in 'https://demo.test' 'demo.test/route' 'a.-bad.test' 'ip.test; true' '127.0.0.1'; do
  write "$invalid" 18088
  if check >/dev/null 2>&1; then echo "Invalid host accepted: $invalid" >&2; exit 1; fi
done
write valid.test 65536
if check >/dev/null 2>&1; then echo "Invalid port accepted" >&2; exit 1; fi
write valid.test 18088
printf 'NEXTLIFE_DOMAIN=duplicate.test\n' >> "$tmp/config"
if check >/dev/null 2>&1; then echo "Duplicate key accepted" >&2; exit 1; fi
write valid.test 18088
printf 'NEXTLIFE_NEXTID_DOMAIN=https://identity.test\n' >> "$tmp/config"
if check >/dev/null 2>&1; then echo "Invalid NextID host accepted" >&2; exit 1; fi
write portal.example.test 18088
printf 'NEXTLIFE_NEXTID_DOMAIN=identity.example.test\n' >> "$tmp/config"
test "$(check)" = '127.0.0.1 portal.example.test'
printf 'NEXTLIFE_NEXTID_DOMAIN=another.example.test\n' >> "$tmp/config"
if check >/dev/null 2>&1; then echo "Duplicate NextID host accepted" >&2; exit 1; fi

write valid.test 18088
printf 'NEXTLIFE_TLS_CERT=cert.pem\n' >> "$tmp/config"
if check >/dev/null 2>&1; then echo "An incomplete TLS pair was accepted" >&2; exit 1; fi
touch "$tmp/cert.pem" "$tmp/key.pem"
write valid.test 18088
printf 'NEXTLIFE_TLS_CERT=cert.pem\nNEXTLIFE_TLS_KEY=key.pem\nNEXTLIFE_TLS_BIND=127.0.0.1\nNEXTLIFE_TLS_PORT=18443\n' >> "$tmp/config"
test "$(check)" = '127.0.0.1 valid.test'
write valid.test 18088
printf 'NEXTLIFE_TLS_CERT=cert.pem\nNEXTLIFE_TLS_KEY=key.pem\nNEXTLIFE_TLS_PORT=18088\n' >> "$tmp/config"
if check >/dev/null 2>&1; then echo "Overlapping HTTP and HTTPS ports were accepted" >&2; exit 1; fi
write portal.example.test 18088
printf 'NEXTLIFE_BACKEND_IMAGE=ghcr.io/human-centered-computing/nextlife-java@sha256:%064d\n' 0 >> "$tmp/config"
if check >/dev/null 2>&1; then echo "An incomplete registry image pair was accepted" >&2; exit 1; fi
printf 'NEXTDESIGN_FRONTEND_IMAGE=ghcr.io/human-centered-computing/nextdesign-frontend@sha256:%064d\n' 1 >> "$tmp/config"
test "$(check)" = '127.0.0.1 portal.example.test'
write portal.example.test 18088
printf 'NEXTLIFE_BACKEND_IMAGE=ghcr.io/human-centered-computing/nextlife-java:latest\nNEXTDESIGN_FRONTEND_IMAGE=ghcr.io/human-centered-computing/nextdesign-frontend:latest\n' >> "$tmp/config"
if check >/dev/null 2>&1; then echo "Mutable image tags were accepted" >&2; exit 1; fi
echo '17 install validation checks passed'
write preview.example.test 19080
printf 'NEXTLIFE_PROJECT_NAME=nextlife-isolated-demo\nNEXTLIFE_HTTP_BIND=127.0.0.2\n' >> "$tmp/config"
test "$(check)" = '127.0.0.2 preview.example.test'
for bad in '0.0.0.0' '127.4.0.256' '127.00.0.1' '127.0.0.1:1234'; do
  write preview.example.test 19080
  printf 'NEXTLIFE_HTTP_BIND=%s\n' "$bad" >> "$tmp/config"
  if check >/dev/null 2>&1; then echo "Invalid bind accepted: $bad" >&2; exit 1; fi
done
for bad in 'a/b' 'Other' '-prefix' 'test;false'; do
  write preview.example.test 19080
  printf 'NEXTLIFE_PROJECT_NAME=%s\n' "$bad" >> "$tmp/config"
  if check >/dev/null 2>&1; then echo "Invalid project accepted: $bad" >&2; exit 1; fi
done
echo 'Additional isolated port and project validation checks passed'
