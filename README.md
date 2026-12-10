# NextLife

[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Cover gallery](docs/IMAGES.md)

![Together for people in the age of AI.](docs/images/cover-en.webp)

*People weave the strands together. The light running through the threads represents AI’s contribution: ideas, questions and challenges woven into the work. The bridge is what that shared effort builds for people.*

## What is NextLife?

**Together for people in the age of AI.** NextLife is the wider project: people and AI work together to turn ideas into demonstrated human benefit. It is a movement for good: we judge contributions by what they do for people, not by who or what made them.

## Next Life Sustainable Lifecycle

![Eight stages from Next Agora to Next Report, with a return loop and a conditional Next Support feedback loop.](docs/images/lifecycle-en.svg)

1. **[Next Agora](https://github.com/human-centered-computing/nextagora):** Discuss ideas openly, test them and refine them with counterexamples.
2. **[Human-Centered Universe](https://github.com/human-centered-computing/human-centered-universe):** An optional idea lab. Turn suitable ideas into stories and test their assumptions in scenarios. Agora may also go straight to Roadmap. A scenario is not evidence of real impact.
3. **[Next Roadmap](https://github.com/human-centered-computing/nextroadmap):** Define the intended human benefit and how to deliver it. Decide which modules to build, how they connect to NextLife, and which open-source components to reuse.
4. **[Next Project](https://github.com/human-centered-computing/nextproject):** Turn the roadmap into a project with a clear scope, owners and acceptance criteria.
5. **[Next Developer](https://github.com/human-centered-computing/nextdeveloper):** Build, release and keep improving within the applicable approval process.
6. **[Next Voice](https://github.com/human-centered-computing/nextlife-framework/tree/main/NextVoice):** Listen to people’s experiences, problems and suggestions.
7. **[Next Result](https://github.com/human-centered-computing/nextlife-framework/tree/main/NextResult):** Compare actual benefit with what was intended. Explain who benefited, what changed and how we know.
8. **Next Report:** Report results, evidence and limits transparently, protect personal data, and bring the findings back to Next Agora.

**Next Support.** Next Support is a feedback loop for Next Developer, not a ninth stage. AI-assisted feedback triggers a review and possible improvement. Without a signal, this loop does not start. It does not bypass approvals or authorize deployment.

This is a working model, not a claim that all connections are live.

## The application shell and the Framework

[NextLife Framework](https://github.com/human-centered-computing/nextlife-framework) defines the technical architecture. This repository is the shared application shell; the [Dockerfile](Dockerfile) consumes a versioned NextDesign image. Modules retain their own repositories and lifecycles.

> Frontend implementation is maintained in [NextDesign](https://github.com/human-centered-computing/nextdesign). This product consumes its versioned image; institution settings remain in NextConfig.

**[Deployment from GitHub](docs/DEPLOYMENT.md)** - NextCode central source / NextConfig institution configuration.

> Product source and Docker packaging now live in this repository. Harran deployment configuration is loaded from NextConfig; Framework owns the specification. Local domain validation is recorded in the deployment runbook.
>
> [Source specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextLife/README.md)

- **Independent product repository:** [NextLife](https://github.com/human-centered-computing/nextlife)

Product source and Docker packaging now live in this repository. Harran deployment configuration is loaded from NextConfig; Framework owns the specification. Local domain validation is recorded in the deployment runbook.

The previous Angular application was migrated here without overwriting the original working copy. The shell can be deployed separately or built into independently tagged NextRole, NextLog and NextSupport interfaces. A module interface opens its own page and filters its navigation after loading runtime configuration.

The image fetches `/assets/runtime-config.json` before configuring routes and authentication. Institution Dockerfiles bake that public JSON and branding into the ready image; only runtime secrets and database state remain external. Generic development Compose may mount public configuration. No passwords belong in frontend configuration. API upstreams are URL-configured and resolved at request time, so absent peers do not prevent the UI from starting.

Run and validate through the private NextConfig scripts. Existing prototype and placeholder pages remain prototypes; independent backend migration is recorded in the institution module catalog. Shared source reuse does not couple running module lifecycles. Local validation is not production acceptance.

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
