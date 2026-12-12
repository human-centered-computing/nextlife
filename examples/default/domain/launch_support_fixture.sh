#!/usr/bin/env bash
# Explicit synthetic test only; do not use the public profile launcher.
set -euo pipefail
here=$(cd -- "$(dirname -- "$0")" && pwd -P)
[[ $# -eq 1 || ( $# -eq 3 && "$2" == --ca-file ) ]] || {
  echo "Usage: bash launch_support_fixture.sh FIXTURE_STATE [--ca-file SYNTHETIC_CERT]" >&2
  exit 2
}
NEXTLIFE_SETUP_PROJECT=test-nextlife-support exec bash "$here/install.sh" "$@"
