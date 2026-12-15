# NextLife Java and NextDesign Angular

NextLife owns the Java API and installation configuration. NextDesign is the
canonical Angular application and presentation layer, including the adapters
that present approved open-source services. The Java image never builds or
serves an Angular bundle. This repository no longer includes the legacy
Angular frontend or its dedicated build workflow. Current frontend checks
belong to [NextDesign](https://github.com/human-centered-computing/nextdesign/actions/workflows/frontend.yml).

For reference or recovery, the last tracked legacy tree is available at
[the archived NextLife revision](https://github.com/human-centered-computing/nextlife/tree/e31b859458fb11606462c4b75d83e4d22e8fc6b0/frontend).
Use a separate checkout at that revision to inspect or rebuild the archived
frontend. Do not use this repository's Java Dockerfile as a frontend build.
Do not switch an institutional deployment to a legacy profile as part of this cleanup.

## Start from adjacent checkouts

Keep `nextlife` and `nextdesign` adjacent. In `nextlife/install.env` set
`NEXTLIFE_DOMAIN`, `NEXTLIFE_HTTP_PORT`, and `NEXTDESIGN_BRANDING`.
Do not add credentials to this file; it is readable configuration.
The installer generates a read-only browser configuration for the HTTPS
identity host. By default `nextlife.example.org` uses `nextid.example.org`;
set `NEXTLIFE_NEXTID_DOMAIN` if the institution uses a different host. This
selects an existing NextID service; it does not configure accounts or start NextID.

- `./run.sh backend` builds and starts Java only. It does not need a
  NextDesign checkout, and does not publish a host port.
- `./run.sh up` adds Angular and a common reverse proxy. The proxy passes
  `/api/nextlife/` to Java and pages to Angular. Other API routes return an
  explicit unavailable response. The command waits for the Java and proxy health checks; other module APIs are not enabled.
- `./run.sh check` validates Compose, `./run.sh ps` shows state, and
  `./run.sh down` stops only this stack without deleting volumes or images.

The reverse proxy listens only on loopback and rejects unconfigured Host
headers. The configured domain is registered as a **Docker-network alias**.
For a Mac-hosted address without a DNS mapping, `./run.sh hosts` prints the
entry a machine administrator can apply if desired. For a temporary check:

```sh
curl --resolve nextlife.harran.edu.tr:18088:127.0.0.1 \
  http://nextlife.harran.edu.tr:18088/api/nextlife/config
```

### Same Docker stack on a Mac or server

- Keep the Java API private. Angular remains in NextDesign: all shared UI,
  themes and open-source adapters belong there, rather than in the Java image.
- For HTTPS, set both NEXTLIFE_TLS_CERT and NEXTLIFE_TLS_KEY in the same
  installation file. The Compose-managed TLS proxy reads them as read-only
  mounts; no Nginx installation on the host is needed. The default HTTPS bind
  address is loopback, with port 443. Change the port if the default is busy.
- For a server, copy deploy/install.server.env.example to install.server.env
  and update the hostname and certificate paths. Run
  NEXTLIFE_INSTALL_FILE=./install.server.env ./run.sh check, then
  NEXTLIFE_INSTALL_FILE=./install.server.env ./run.sh up. The server example
  explicitly publishes HTTPS on port 443. The HTTP bridge remains loopback-only.
- Point authoritative DNS at the server, provision and renew a trusted TLS
  certificate, and open HTTPS in the host firewall. The installer cannot perform
  those provider operations on its own. Configure the exact HTTPS
  /auth/callback redirect URI and web origin in NextID for nextlife-web.
  Bootstrap health covers Java and browser delivery; it does not prove
  successful login or institutional module readiness.

### Install published GitHub images

Obtain the image digests from the successful NextLife and NextDesign release
workflows. Set NEXTLIFE_BACKEND_IMAGE and NEXTDESIGN_FRONTEND_IMAGE to the
documented GHCR repository names with their exact sha256 digests. The same
installer then pulls the immutable images instead of building local code;
a sibling NextDesign checkout is not needed for this mode. If a package is
private, authenticate Docker to GHCR outside install.env using a package-read
credential. Run the same check and up commands and record both image digests
with the installation result. Neither release workflow deploys the Java
image to a server.
