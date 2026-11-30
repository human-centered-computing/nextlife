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
