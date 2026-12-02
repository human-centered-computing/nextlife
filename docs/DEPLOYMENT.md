# Run NextLife on another computer or a server

[English](DEPLOYMENT.md) · [Türkçe](DEPLOYMENT.tr.md) · [Deutsch](DEPLOYMENT.de.md) · [العربية](DEPLOYMENT.ar.md)

Status: local deployment preparation and configuration validation, not a new production-server acceptance.
The base installation below uses committed sources; changes made after the frozen source revision are not included automatically.
Run commands in Bash on Linux, macOS or Windows WSL2. Start from an empty parent directory for the clones.

## What belongs where

| Repository | Purpose |
|---|---|
| `nextcode/<ApplicationName>/` | Application source, including `NextLife`, `NextID` and the factory modules |
| `nextconfig/harran.edu.tr/` | Institution Compose files, public runtime configuration, realm/role definitions and source locks |
| `nextopensource/Core/<ComponentID>/source` | Pinned third-party source and original licenses; Forgejo, Keycloak and CometBFT are registered here |
| Ignored `.runtime/` folders, Docker volumes, external secret store | Passwords, keys, user data, database state and private backups |

A GitHub clone restores code and configuration, **not existing users, passwords, MFA, records or uploaded data**.
Use the migration/backup section for an existing installation. The imported application manifests record
original provenance; the selected NextCode commit identifies the actual central source used for this build.

## 1. Requirements and access

- Docker Engine/Desktop, Buildx and a current Compose plugin supporting `additional_contexts` and `!reset`.
  Use Compose 2.24.4 or newer; this guide uses `docker compose`, not the legacy `docker-compose` binary.
- Git, Python 3.10+, OpenSSL and Bash. Application Node/Java builds run in containers; host Node/Java are not required.
- Read access to the private HCC repositories and working SSH authentication to GitHub. Registry, Maven/npm
  and upstream access are needed for first source builds. An offline Git server does not cache those dependencies.
- Available local ports 80/443, 8180, 8188 and the selected module ports; NextCode optionally uses 8220/2224.
  Check existing services before starting. Capacity depends on modules; a Keycloak source build and optional
  AI models need substantially more memory/disk than the UI alone. No cross-platform minimum has been benchmarked.

Check `docker version`, `docker compose version`, `docker buildx version`, `git --version`, `python3 --version`
and `openssl version`. On Windows, use WSL2 with Docker integration and LF line endings. Its Linux hosts/CA
store does not automatically configure the Windows browser's hosts/CA store.

Official references: [Docker Engine](https://docs.docker.com/engine/install/),
[Compose installation](https://docs.docker.com/compose/install/),
[Compose merge/reset](https://docs.docker.com/reference/compose-file/merge/).

## 2. Clone and freeze the installation revision

```bash
git clone git@github.com:human-centered-computing/nextcode.git nextcode
git clone git@github.com:human-centered-computing/nextconfig.git nextconfig
NEXTCODE_REVISION="$(git -C nextcode rev-parse HEAD)"
NEXTCONFIG_REVISION="$(git -C nextconfig rev-parse HEAD)"
git -C nextcode checkout --detach "$NEXTCODE_REVISION"
git -C nextconfig checkout --detach "$NEXTCONFIG_REVISION"
```

Use reviewed commit IDs or release references for a server rollout and record both full SHAs in the deployment
record. The variables above freeze the cloned revisions; they are not independent release approval.
Do not copy a personal directory, an existing `.runtime` directory or a live database into Git.

## 3. Build NextID from Core without giving Docker private Git credentials

The pinned NextID `core.lock` points to Keycloak source in NextOpenSource/Core. Its HTTPS HCC URL needs private
repository access. If using SSH authentication, the following host-only rewrite applies to this organization:

```bash
git config --global url."git@github.com:human-centered-computing/".insteadOf "https://github.com/human-centered-computing/"
cd nextcode/NextID
bash scripts/fetch-core.sh
bash scripts/build-local.sh
cd ../..
```

The first command changes the current user's Git routing for HCC HTTPS URLs; use an approved equivalent
credential helper if preferred. `fetch-core.sh` verifies the locked commit/tree and exports source without
Git credentials. It refuses to overwrite an existing export. `build-local.sh` builds `nextid-core:26.8.2-local`
and `nextid:26.8.2-local` from that export. Preserve the source/lock record and original licenses.
These source builds can take a long time. They were not repeated on a second physical machine for this guide.

The `compose.prebuilt-product.yaml` override below uses this already-built product image and prevents the
original generic product builder from fetching a private Git repository inside a Docker build.
Use the default Docker builder with access to these local images; an isolated remote builder needs an
approved image transfer/registry. Never put a GitHub token, SSH private key or password in a Dockerfile.

## 4. Prepare a fresh base installation from NextCode

Run from the directory containing both clones:

```bash
python3 nextconfig/scripts/prepare-deployment.py \
  --nextcode-root "$PWD/nextcode" --nextcode-revision "$NEXTCODE_REVISION" \
  --module NextID --module NextLife --module NextLog --module NextRole \
  --module NextSupport --module NextOrg --module NextVoice
```

The central-source mode checks the exact Git HEAD, a clean source checkout, application manifests and
Dockerfiles. It generates local secrets once, public local TLS material and private module environment files.
Actual central-source revisions are recorded in each `.runtime/source-revisions.json`. Existing secrets
are preserved. Do not publish `docker compose config` output from a real deployment: it can contain secrets.

This is the documented base set. The old institution-wide launcher has a broader preparation scope;
use the selected commands here to keep the source revision and module selection explicit.

## 5. Start identity, then base modules

```bash
docker network create hcc-harran-ingress
cd nextconfig/harran.edu.tr/NextID
docker compose --env-file .runtime/deployment.env -f docker-compose.yml \
  -f compose.prebuilt-product.yaml build nextid-core institution-init
docker compose --env-file .runtime/deployment.env -f docker-compose.yml \
  -f compose.prebuilt-product.yaml up -d nextid-db nextid-core institution-init
docker compose --env-file .runtime/deployment.env -f docker-compose.yml \
  -f compose.prebuilt-product.yaml wait institution-init
cd ../../..
for module in NextLog NextRole NextSupport NextOrg NextVoice NextLife; do
  HCC_SKIP_PREPARE=1 HCC_DEFER_GATEWAY=1 \
    bash nextconfig/scripts/deploy-module.sh "$module" up -d --build
done
```

Create the named network only if it does not already exist. All three NextID Compose commands must include
the override. An unsuccessful `institution-init` exit must be investigated before continuing.
Keep `HCC_SKIP_PREPARE=1` for this prepared deployment: automatic generic preparation otherwise selects the
legacy independent-repository source mode. Do not use `down -v`; it removes persistent data.

## 6. Local names, certificates and first login

For a local replica, the addresses are `https://nextlife.harran.edu.tr` and `https://nextid.harran.edu.tr`.
The other configured identity/role/log/support names also resolve to the local gateway.
An OS administrator must add the configured names to hosts/DNS and trust the **public** local certificate:

```bash
cd nextconfig/harran.edu.tr
bash install-local.command
cd ../..
```

This helper installs hosts entries and macOS certificate trust. On Linux, install the public `identity.crt`
from `nextconfig/harran.edu.tr/.runtime/tls/` in the distribution's approved CA store and update it; browsers
may use their own certificate store. On Windows, configure the Windows hosts/CA store for the browser too.
Verify the certificate fingerprint through the trusted operator channel. Do not disable TLS validation or
copy the private `.key` files to clients. Local hosts changes affect only that computer, not public DNS.

New installations create `harran-admin` only when absent. Initial administrator credentials are generated
under `nextconfig/harran.edu.tr/.runtime/initial-admin.env`; the NextID bootstrap administration credentials
are under `NextID/deployment/.runtime/nextid.env`. Read them privately on the machine, complete the normal
first-login password/MFA setup, and use the institution's access-management process.
A Git clone does not recreate `muratdelen` or any former user's password/MFA. Restore the identity database,
or create/verify the intended account through NextID before assigning its approved roles.

## 7. Optional NextCode Git server and NextID SSO

After identity and the base gateway work:

```bash
cd nextcode
docker compose up -d --wait
python3 tools/bootstrap_local.py
python3 ../nextconfig/scripts/reconcile-managed-administrator.py
docker compose --env-file deployment/nextlife.env.example \
  -f compose.yaml -f compose.nextlife.yaml up -d --wait
NEXTCODE_NEXTID_CA_FILE="$(cd ../nextconfig/harran.edu.tr/.runtime/tls && pwd)/identity.crt" \
  python3 tools/configure_nextid.py --config-root ../nextconfig
cd ..
```

The last command requires the **existing, verified** `muratdelen` account and explicit institution approval
for its administrator role. The tool creates the confidential client, maps the trusted NEXTCODE_SUPERADMIN
role and preserves passwords/MFA. Other first-login users are not promoted. The menu appears when registry
health checks pass and the signed-in user has permission. The local bootstrap account remains a separate
recovery identity; its ignored `.runtime/local-admin.json` must be protected.

The local Git repository initially has no application commit. After an explicitly reviewed initial import,
save an explicit feature branch with `tools/sync_git.py save-local --branch feat/initial-import` (create that
branch from the frozen source first). Normal `compare` / `publish` operations preserve divergent histories;
initialization is not permission to force-push or replace an existing local main. Select the imported branch
in the Git UI. See [NextCode operations](https://github.com/human-centered-computing/nextcode/blob/main/docs/OPERATIONS.md) for SSH key isolation and synchronization.

## 8. Optional modules and external dependencies

Prepare each additional module against the same NextCode SHA before starting it. When preparing another
selection, all generated environment files use the selected central source mode; keep the frozen checkout
clean. Only implemented, healthy and authorized modules appear in the dynamic menu.

- NextContribution needs its separately scoped factory/signing credential volumes; create/install them with
  the pinned product's scripts. Never use a blanket administrator token for an ingestion workload.
- NextLedger needs initialized CometBFT state, reviewed signing material and the node deployment procedure;
  the four local containers are not four independent production operators.
- NextAI models, provider approval, API credentials and model caches are separate. An unavailable provider
  must not be presented as successful analysis. No AI model or automatic external action is enabled by this guide.
- Host CLI/Git/Docker factory bridges require explicit, least-privilege configuration. This guide does not
  resolve the remaining exact-revision approval, synthetic workspace or full offline-factory limitations.

## 9. Server-specific settings

The supplied profile is for Harran's named domains and loopback binding. For an institution server, obtain
authorized DNS and valid TLS first. `deployment/domains.json` controls the gateway bind/interface, ports,
network and issuer, but changing that file alone is not a domain migration. Review together:

- NextLife gateway `server_name` / proxy routes, `module-catalog.json`, and module public runtime JSON;
- NextID hostname, realm clients, allowed redirect/logout URLs, origins, audience and institution claims;
- NextCode public ROOT_URL, SSH host/port, trusted CA and its NextID client's exact callback;
- TLS certificate/key provisioning, firewall/reverse proxy and external backup/secret storage.

Expose only the reviewed gateway/SSH endpoints; keep databases and internal APIs private. Install valid
server certificates at the configured gateway paths before publishing. Do not ship local self-signed keys
or point another institution's public domains to an unapproved host. Remote server installation, DNS/TLS
and production access approval are separate operator actions, not completed by merging this guide.

## 10. Checks, backup, restore and updates

```bash
python3 nextconfig/scripts/check-domain-deployment.py --resolve-local
python3 nextconfig/scripts/check-module-menu.py
```

The first check preserves TLS verification while resolving the configured local test endpoints. Browser
acceptance must include login/logout, module permissions, a permitted create/read action and correct denial
for an unprivileged account. A green health URL alone is not end-to-end integration evidence.

Back up both the data and its required runtime secrets, separately from Git: NextID PostgreSQL (users,
password hashes and MFA), module PostgreSQL databases, NextCode's `forgejo-data` + `forgejo-config` volumes,
ledger state/signing material where applicable, uploads and secret-store recovery material. Use consistent
database dumps or stopped-service snapshots, encrypt them on separate storage and test restoration into
**new** volumes. Never restore over an active installation as an experiment. Do not copy a live SQLite file
without a consistency procedure. `.runtime` and same-disk Docker volumes are not disaster-recovery backups.

For an existing institution, keep its database/realm, signing keys and `.runtime` secrets; follow the existing
NextConfig migration/backup procedures. The managed bootstrap is additive and does not reset credentials.
Before an update, record the two source SHAs, container image IDs/digests, volume mapping and schema version;
back up, review migrations, freeze the replacement SHAs and regenerate configuration for those sources.
A source/image rollback does not undo database migrations; restore schema-compatible backups only after review.

## Troubleshooting and verification scope

| Symptom | Check |
|---|---|
| Private clone/fetch fails | HCC repository read permission and host SSH/credential-helper configuration; no secrets in image layers |
| Wrong issuer / invalid redirect | Same scheme, hostname, port, realm and callback in browser, token and NextID client |
| Certificate error | Correct host mapping, certificate SAN, trusted public CA and full chain; never disable verification |
| Missing menu | Module catalog enabled, health checks healthy on ingress, correct application permission, renewed login after role changes |
| NextCode identity tool fails | Existing verified muratdelen, correct config root, running NextID and readable approved runtime secrets |
| Port/volume conflict | Existing installation and expected volume names; do not delete volumes to fix a port conflict |
| Source preparation rejects checkout | Exact full commit SHA, clean Git state, correct application manifests and central root |

Validation for this change: central-source resolver tests, fresh temporary-directory preparation, Compose
model/override checks, JSON/Python checks and preserved integration settings. Existing local login/menu/Git
continuity evidence is in VALIDATION.md. A complete fresh Keycloak build and remote production rollout were
not repeated; those remain acceptance work for the destination machine. AI assistance: Codex prepared the
runbook and deployment support; completed Gemini changes are included in the saved source; later work remains separate.
