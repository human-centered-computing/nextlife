# NextLife application shell

[English](README.md) · [Deutsch](README.de.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md)

> The implementation and local Compose project currently remain in the Framework; standalone source transfer and validation are separate work. This repository does not claim a working deployment.
>
> [Source specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextLife/README.md)

- **Independent product repository:** [NextLife](https://github.com/human-centered-computing/nextlife)

The implementation and local Compose project currently remain in the Framework; standalone source transfer and validation are separate work. This repository does not claim a working deployment.

The previous Angular application was migrated here without overwriting the original working copy. The shell can be deployed separately or built into independently tagged NextRole, NextLog and NextSupport interfaces. A module interface opens its own page and filters its navigation after loading runtime configuration.

The image fetches `/assets/runtime-config.json` before configuring routes and authentication. NextConfig supplies that JSON and institution-owned branding through read-only mounts. No passwords belong in frontend configuration. API upstreams are URL-configured and resolved at request time, so absent peers do not prevent the UI from starting.

Run and validate through the private NextConfig scripts. Existing prototype and placeholder pages remain prototypes; independent backend migration is recorded in the institution module catalog. Shared source reuse does not couple running module lifecycles. Local validation is not production acceptance.
