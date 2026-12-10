> Frontend implementation is maintained in [NextDesign](https://github.com/human-centered-computing/nextdesign). This product consumes its versioned image; institution settings remain in NextConfig.

# NextLife application shell

[English](README.md) · [Deutsch](README.de.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md)

**[Deployment from GitHub](docs/DEPLOYMENT.md)** - NextCode central source / NextConfig institution configuration.

> Product source and Docker packaging now live in this repository. Harran deployment configuration is loaded from NextConfig; Framework owns the specification. Local domain validation is recorded in the deployment runbook.
>
> [Source specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextLife/README.md)

- **Independent product repository:** [NextLife](https://github.com/human-centered-computing/nextlife)

Product source and Docker packaging now live in this repository. Harran deployment configuration is loaded from NextConfig; Framework owns the specification. Local domain validation is recorded in the deployment runbook.

The previous Angular application was migrated here without overwriting the original working copy. The shell can be deployed separately or built into independently tagged NextRole, NextLog and NextSupport interfaces. A module interface opens its own page and filters its navigation after loading runtime configuration.

The image fetches `/assets/runtime-config.json` before configuring routes and authentication. Institution Dockerfiles bake that public JSON and branding into the ready image; only runtime secrets and database state remain external. Generic development Compose may mount public configuration. No passwords belong in frontend configuration. API upstreams are URL-configured and resolved at request time, so absent peers do not prevent the UI from starting.

Run and validate through the private NextConfig scripts. Existing prototype and placeholder pages remain prototypes; independent backend migration is recorded in the institution module catalog. Shared source reuse does not couple running module lifecycles. Local validation is not production acceptance.

## What is NextLife?

**Together for people in the age of AI.**

NextLife is an ecosystem for turning ideas into human benefit through human–AI collaboration. A movement for good, it distinguishes completed work from demonstrated benefit. This repository is the application shell product; modules retain their own source and lifecycles.

### From ideas to human benefit

1. [Next Agora](https://github.com/human-centered-computing/nextagora): discuss, challenge and develop an idea.
2. [Human-Centered Universe](https://github.com/human-centered-computing/human-centered-universe): explore suitable ideas as stories and challenge their assumptions. This optional idea lab supports Next Agora and Next Roadmap. Ideas can also go directly from Agora to Roadmap. A thought experiment is not evidence of real impact.
3. [Next Roadmap](https://github.com/human-centered-computing/nextroadmap): define expected human benefit and how to deliver it; identify modules to build, their interfaces with NextLife, and open-source reuse.
4. [Next Project](https://github.com/human-centered-computing/nextproject): turn an authorized plan into a project with owners, tasks and acceptance criteria.
5. [Next Developer](https://github.com/human-centered-computing/nextdeveloper): develop and release with separate deployment authorization.
6. [NextResult](https://github.com/human-centered-computing/nextlife-framework/tree/main/NextResult): combine [NextVoice](https://github.com/human-centered-computing/nextlife-framework/tree/main/NextVoice) feedback and other measurements to evaluate outcomes and return findings to Agora.

This is a working model and architectural framing, not a claim of end-to-end live integration.

## Module Portfolios

The following seven portfolios organize the 45 approved module and specialist workspace references. Each contains one Markdown file per module, with its canonical repository and responsibility. No implementation has been copied.

| Portfolio | Modules / Workspaces | Scope |
|---|---:|---|
| [Identity & Organization](Identity-and-Organization/README.md) | 5 | Personalized access, identity, authorization and institutional relationships. |
| [Data & Knowledge](Data-and-Knowledge/README.md) | 9 | Collect, integrate, govern, store, discover and curate information. |
| [Workflow & Communication](Workflow-and-Communication/README.md) | 7 | Coordinate authorized work, services and communication. |
| [Human-Centered Transformation](Human-Centered-Transformation/README.md) | 6 | Human participation, transformation, research, contribution and evidence of actual benefit. |
| [Artificial Intelligence & Analytics](Artificial-Intelligence-and-Analytics/README.md) | 4 | Responsible AI, human-centered evaluation, dashboards and reporting. |
| [Security & Governance](Security-and-Governance/README.md) | 6 | Independent verification, governance, operational evidence and observability. |
| [Software Factory](Software-Factory/README.md) | 8 | Human–AI delivery, planning, technical design, source control, operational readiness and configuration. |
| **Total** | **45** | |

[Approved responsibility analysis](https://github.com/human-centered-computing/nextroadmap/blob/main/NextLife-Framework/MODULE-RESPONSIBILITIES.md) · [PR #37](https://github.com/human-centered-computing/nextroadmap/pull/37)

Navigation and responsibility summaries only. The independently owned product repositories retain their source, releases and implementation. The approved NLF-A02 analysis is the canonical responsibility and boundary record; this catalog does not authorize development or deployment.

## Build and Docker run

```bash
docker build -t hcc/nextlife:local .
# Institution configuration and one-command startup:
cd ../nextconfig/harran.edu.tr/NextLife
./run.sh up -d --build
# After preparation, the equivalent Docker command is:
docker compose --env-file .runtime/deployment.env -f docker-compose.yml up -d --build
```

Source is fetched from the independent HCC repositories at revisions pinned by private NextConfig. Run the institution launcher rather than supplying demo passwords. TLS keys and credentials are runtime-only; human records stay in private databases. See `README.tr.md` for Turkish commands.

## Complete source-to-institution deployment

Clone the HCC `nextconfig` repository beside this product, then use its institution launcher. It fetches pinned product sources from HCC and builds images without any dependency on the previous NETXLIFE directory.

```bash
cd ../nextconfig/harran.edu.tr/NextLife
./run.sh up -d --build
```

The canonical local URLs are `https://nextlife.harran.edu.tr` and `https://nextid.harran.edu.tr`. Initial local hostname and certificate installation requires the operating-system administrator step documented in NextConfig. Existing databases are preserved; changing a realm image does not overwrite an existing realm automatically.

## Module URL standard

Module entry URLs use the configured NextLife portal origin plus the lowercase module ID, for example `/nextrole`, `/nextlog`, `/nextsupport`, `/nextvoice` and `/nextorg`. The menu normalizes entries to this pattern. Prepared module routes remain placeholders until implemented and are not automatically advertised as active. NextID has an in-shell identity page; account security and advanced identity administration remain explicit links to the identity service. Operational endpoints are stored separately in `serviceLinks`; module entry links are in `links`. Backend containers remain independently deployed.

### Center message recipients (2026-12-01)

The responsible selector prefers the current assignment, then the original submitted unit/program. Center may change it to an active NextOrg target. Direct response/resolution uses the user-visible message; forwarding uses a separate UNIT-addressed message. Owner history exposes routing status and target but redacts the unit-only body. Existing historical messages remain submitter-visible through migration V5. Unit messages are stored with the case/recipient snapshot; this does not send email or grant unit staff access.

### NextVoiceResponse / unit representatives

`/nextvoiceresponse` is a representative workspace of the NextVoice domain. Center manages registered NextID users under the exact `nextvoice.center.representatives` permission, plus Center view/institution scope. Active unit membership is a scoped resource authorization: it grants only that unit's currently assigned cases and support notes to Center, never institution-wide Center or identity-administrator access. Deactivation and reassignment are checked on each request. Support notes are CENTER-addressed and omitted from owner APIs. Other units' internal notes are not shown. Center retains user replies, assignment and final closure. V6 preserves membership state/version/audit and earlier case history. No email delivery is implied.

Run the existing NextVoice API/UI and NextLife portal Docker services; this workspace does not require a separate database or identity service. Reproducible local acceptance is provided by NextConfig `scripts/check-nextvoice-response.py`.

## NextAI management integration

The `/nextai` page now manages Providers, Models and Connections through the independent
NextAI API. Management writes/tests require `nextai.manage`; reads require `nextai.view`,
with institution scope in both cases. English, Turkish, German and Arabic resources
use the shared language selector and Arabic RTL. The existing response-assistance
widget remains available. See [NextAI architecture](https://github.com/human-centered-computing/nextai/blob/main/docs/ARCHITECTURE.md) for deployment and gateway contracts.
