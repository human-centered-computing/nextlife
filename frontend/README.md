> Frontend development has moved to [NextDesign](https://github.com/human-centered-computing/nextdesign). This directory is retained as migration history. Production Docker builds consume the central NextDesign image; edit `nextdesign/platform/src` for application screens and `nextdesign/src` / `packages` for the shared shell and design system.

# NextLife Angular interface

This source was migrated from the user-owned NextLife working copy. The same reusable interface is packaged independently for the portal and each implemented module; runtime configuration selects the module entry and client ID before routes are initialized.

Build: `npm ci && npm run build`. Existing tests: `npm test -- --watch=false`.

For deployment, use the private NextConfig launcher and institution-owned runtime JSON/branding. The Docker image reads `/assets/runtime-config.json`; only public configuration belongs there. Credentials must never be embedded in browser assets. Product sources do not own institution URLs, accounts, databases or media. See the parent README and migration-provenance.json for limitations and provenance.
