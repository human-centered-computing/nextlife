# NextLife Java and NextDesign Angular

NextLife owns the Java API and installation configuration. NextDesign is the
canonical Angular application and presentation layer, including the adapters
that present approved open-source services. The Java image never builds or
serves an Angular bundle. The historical `frontend/` tree is not used by
this installation; retain it until remaining legacy consumers are migrated.

## Start from adjacent checkouts

Keep `nextlife` and `nextdesign` adjacent. In `nextlife/install.env` set
`NEXTLIFE_DOMAIN`, `NEXTLIFE_HTTP_PORT`, and `NEXTDESIGN_BRANDING`.
Do not add credentials to this file; it is readable configuration.

- `./run.sh backend` builds and starts Java only. It does not need a
  NextDesign checkout, and does not publish a host port.
- `./run.sh up` adds Angular and a common reverse proxy. The proxy passes
  `/api/nextlife/` to Java and pages to Angular. Other API routes return an
  explicit unavailable response; login and other services are not enabled.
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

On a server use this same stack behind an HTTPS reverse proxy pointing to
the configured local port and preserving the Host header. Point authoritative
DNS at that server, and provision TLS at the server proxy. The installer
cannot create a public DNS record or a trusted certificate without the DNS
and hosting provider's authorization. Do not expose the test stack or treat its
bootstrap health response as ready institutional services.
