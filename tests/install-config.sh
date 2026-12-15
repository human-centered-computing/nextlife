#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -f "$tmp/config"; rmdir "$tmp"' EXIT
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
echo '8 install validation checks passed'
