# NextLife Default: local registry pilot

This is a release candidate for the **NextLife shell + NextID + PostgreSQL**, not an institutional or complete platform deployment. No NextConfig, real data, source compilation, external AI, or additional modules. The supported target is Docker Desktop on Intel macOS (Linux/amd64 server); ARM and Windows are not acceptance targets. The pinned GHCR packages currently require authorized read access even though the source is public. Do not change package visibility or share credentials to run this pilot.

From a reviewed checkout, run:

```sh
bash examples/default/pilot/install.sh
```

The script creates a separate `hc-nextlife-clean` project and identity volume, binds only to the loopback interface, pulls immutable published image digests, and never rebuilds or deletes old resources. Ports 18780 and 18781 must be free. It writes generated local test credentials only to `.runtime/hc-nextlife-clean/local.env` inside this directory; never commit or share that file. Continue the same test with the same checkout and credential file. HTTP probes are **not** proof of browser login.

To retest with a new database without deleting a previous pilot, stop the first project's containers (see below). Then run `bash examples/default/pilot/install.sh --project hc-nextlife-clean-r2` from the repository root. The second project gets its own Docker network, identity volume and `.runtime/hc-nextlife-clean-r2/local.env`. Both runs use the same localhost ports, so only one may run at a time. To stop r2 use its project name and matching environment file.

## Acceptance

1. Open http://127.0.0.1:18780/home in a fresh browser context. The app must redirect to the local NextID nextlife-local sign-in.
2. Sign in as `nextlife-local-viewer` with its locally generated viewer password. Return must land on the local portal. The NextID menu and account link should remain local; optional module links and background calls must not be present.
3. Sign out and revisit `/home`. It must require reauthentication. No external institution requests or host changes belong in this test.
4. If finished, stop only this project, preserving the identity volume:

```sh
cd examples/default/pilot
docker compose -p hc-nextlife-clean --env-file .runtime/hc-nextlife-clean/local.env -f compose.yaml stop
```

## Sources

- [NextDesign isolated registry publication](https://github.com/human-centered-computing/nextdesign/actions/runs/48919224806) (UI revision `7e8e9c667ea8da89bc146c33684939ac4971f355`, no deploy).
- [NextID publish job](https://github.com/human-centered-computing/nextid/actions/runs/48806409430/job/150060939710) (NextID 26.8.2).
- [Official PostgreSQL image](https://hub.docker.com/_/postgres) (16 series, frozen digest).
