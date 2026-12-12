# Opt-in NextSupport acceptance fixture

This additive fixture creates a separate, synthetic NextLife Test realm and
adds one real read-only NextSupport route. It does **not** change the normal
NextLife launcher or any institutional profile. The present identity-only
`local-default` implementation is a core pilot, not the final Default product.
Final Default is expected to cover the same 16 planned modules as Harran,
with independent blank settings and data. This single-module fixture is not a
scope reduction and does not change that target.

Requirements: the reviewed NextDesign code in
[NextDesign #28](https://github.com/human-centered-computing/nextdesign/pull/28)
must be available as an exact approved registry digest, [The test-only candidate was verified and privately published without a deployment step](https://github.com/human-centered-computing/nextdesign/actions/runs/48938051389); the test machine
must already be authorized to pull that image, NextID and the pinned NextSupport
candidate. Never pass credentials to this command. Use free loopback port 19443 (the ordinary test's 443 remains untouched)
and, if required, your own already-verified non-overlapping private /24.

Run from this source tree:

```bash
umask 077
TEST_DIR="$(mktemp -d)"
APPROVED_TEST_FRONTEND_DIGEST='ghcr.io/human-centered-computing/nextdesign-frontend@sha256:1c94d8d17c50867fa6f321155eaa59c1affe8530c2039895092b9c1928de620f'
openssl req -x509 -newkey rsa:2048 -nodes -days 1 \
  -keyout "$TEST_DIR/key.pem" -out "$TEST_DIR/cert.pem" \
  -subj '/CN=nextlife.example.test' \
  -addext 'subjectAltName=DNS:nextlife.example.test,DNS:nextid.example.test'
python3 examples/default/domain/prepare_support_fixture.py \
  --state "$TEST_DIR/state" --domain example.test \
  --cert "$TEST_DIR/cert.pem" --key "$TEST_DIR/key.pem" \
  --frontend-image "$APPROVED_TEST_FRONTEND_DIGEST"
bash examples/default/domain/launch_support_fixture.sh \
  "$TEST_DIR/state" --ca-file "$TEST_DIR/cert.pem"
```

Append `--network-cidr YOUR_VERIFIED_FREE_PRIVATE_24` to the preparation command
if needed. The companion project `test-nextlife-support` has its own identity volume
and cannot reuse the general `test-nextlife-setup` test bundle or volume. No command above stops, deletes or resets prior
installations. The installer will stop on mismatched bundle ownership.

Map only `nextlife.example.test` and `nextid.example.test` to loopback in a
disposable browser and trust only the synthetic certificate public-key pin
within that process. Open `https://nextlife.example.test:19443`. Do not change
system trust, DNS or `/etc/hosts`. As the
synthetic `nextlife-local-viewer`, verify that the NextSupport card opens a
real guide returned by the exact authenticated GET. Then use
`nextlife-no-support` and confirm that the card is hidden and a direct route
cannot open it. Both generated test passwords remain inside the private state
directory. No AI answer, institution API or write route is exposed.

A successful bundle generation or Docker health check alone is not a pass:
the real signed browser GET and the ungranted-user case must be observed.
See the reviewed [end-to-end fixture checklist](https://github.com/human-centered-computing/nextdesign/pull/28).
