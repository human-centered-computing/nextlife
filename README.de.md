# NextLife

[English](README.md) · [Deutsch](README.de.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md)

**[Installation von GitHub](docs/DEPLOYMENT.de.md)** - NextCode central source / NextConfig institution configuration.

> Implementierung und lokales Compose-Projekt verbleiben derzeit im Framework; Quellcodeübertragung und Validierung sind gesonderte Arbeiten. Dieses Repository belegt keine lauffähige Bereitstellung.
>
> [Quellspezifikation](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextLife/README.de.md)

- **Eigenständiges Produkt-Repository:** [NextLife](https://github.com/human-centered-computing/nextlife)

Implementierung und lokales Compose-Projekt verbleiben derzeit im Framework; Quellcodeübertragung und Validierung sind gesonderte Arbeiten. Dieses Repository belegt keine lauffähige Bereitstellung.

Dieses Modul wird unabhängig bereitgestellt und verwendet die gemeinsame NextID-Anmeldung. Harran-Konfiguration und Markenressourcen werden ausschließlich aus harran.edu.tr im privaten NextConfig-Repository geladen. Lokale Anmelde- und Dienstprüfungen erfolgten am 30. November 2026. Keine Übertragung realer Benutzer oder Produktionsdaten und keine Produktionsumstellung. Details und Herkunft: englische README und migration-provenance.json.

## Was ist NextLife?

**Gemeinsam für Menschen im Zeitalter der KI.**

NextLife ist ein Ökosystem für die Zusammenarbeit zwischen Menschen und KI zum Nutzen der Menschen. Dieses Repository enthält die gemeinsame Anwendungshülle; die Module behalten ihre eigenen Lebenszyklen.

Next Agora entwickelt Ideen. Geeignete Vorschläge können im Human-Centered Universe als Gedankenexperiment erkundet werden. Next Roadmap beschreibt Nutzen, Umsetzung, Module, Schnittstellen mit NextLife und mögliche Open-Source-Wiederverwendung. Next Project organisiert genehmigte Arbeit; Next Developer setzt sie um. NextResult bewertet die Wirkung anhand von Messungen und Rückmeldungen aus NextVoice und führt Erkenntnisse zu Agora zurück. Dieser Ablauf beschreibt das Zielbild, keine durchgängig aktive Integration.

## Module Portfolios

Die sieben Bereiche ordnen die 45 genehmigten Modul- und Arbeitsbereichsreferenzen. Jeder enthält eine Markdown-Datei pro Modul mit dem zuständigen Repository und seiner Aufgabe. Keine Implementierung wurde kopiert.

| Portfolio | Modules / Workspaces | Scope |
|---|---:|---|
| [Identity & Organization](Identity-and-Organization/README.de.md) | 5 | Personalisierter Zugang, Identität, Autorisierung und institutionelle Beziehungen. |
| [Data & Knowledge](Data-and-Knowledge/README.de.md) | 9 | Informationen erfassen, integrieren, verwalten, speichern, finden und kuratieren. |
| [Workflow & Communication](Workflow-and-Communication/README.de.md) | 7 | Autorisierte Aufgaben, Dienste und Kommunikation koordinieren. |
| [Human-Centered Transformation](Human-Centered-Transformation/README.de.md) | 6 | Menschliche Teilhabe, Transformation, Forschung, Beiträge und Nachweise tatsächlichen Nutzens. |
| [Artificial Intelligence & Analytics](Artificial-Intelligence-and-Analytics/README.de.md) | 4 | Verantwortungsvolle KI, menschenzentrierte Bewertung, Dashboards und Berichte. |
| [Security & Governance](Security-and-Governance/README.de.md) | 6 | Unabhängige Prüfung, Governance, Betriebsnachweise und Beobachtbarkeit. |
| [Software Factory](Software-Factory/README.de.md) | 8 | Softwarelieferung durch Mensch und KI, Planung, technische Gestaltung, Versionskontrolle, Betriebsbereitschaft und Konfiguration. |
| **Total** | **45** | |

[Genehmigte Verantwortlichkeitsanalyse](https://github.com/human-centered-computing/nextroadmap/blob/main/NextLife-Framework/MODULE-RESPONSIBILITIES.md) · [PR #37](https://github.com/human-centered-computing/nextroadmap/pull/37)

Nur Navigation und Kurzbeschreibungen. Quellcode, Releases und Implementierung verbleiben in den eigenständigen Produkt-Repositories. Die genehmigte NLF-A02-Analyse ist maßgeblich für Verantwortlichkeiten und Grenzen; der Katalog autorisiert weder Entwicklung noch Bereitstellung.

## Module URL standard

Module verwenden die konfigurierte NextLife-Adresse mit kleingeschriebener Modulkennung, etwa `/nextrole`, `/nextlog`, `/nextsupport`, `/nextvoice` und `/nextorg`. Das Menü vereinheitlicht diese URLs. Noch nicht implementierte Module bleiben als vorbereitet gekennzeichnet und werden nicht automatisch aktiv. NextID hat eine gemeinsame Identitätsseite; Kontosicherheit und erweiterte Verwaltung bleiben explizite Links zum Identitätsdienst. `links` enthält Moduleinstiege, `serviceLinks` operative Endpunkte. Backends bleiben unabhängig.

### Center message recipients (2026-12-01)

The responsible selector prefers the current assignment, then the original submitted unit/program. Center may change it to an active NextOrg target. Direct response/resolution uses the user-visible message; forwarding uses a separate UNIT-addressed message. Owner history exposes routing status and target but redacts the unit-only body. Existing historical messages remain submitter-visible through migration V5. Unit messages are stored with the case/recipient snapshot; this does not send email or grant unit staff access.

### NextVoiceResponse / unit representatives

`/nextvoiceresponse` is a representative workspace of the NextVoice domain. Center manages registered NextID users under the exact `nextvoice.center.representatives` permission, plus Center view/institution scope. Active unit membership is a scoped resource authorization: it grants only that unit's currently assigned cases and support notes to Center, never institution-wide Center or identity-administrator access. Deactivation and reassignment are checked on each request. Support notes are CENTER-addressed and omitted from owner APIs. Other units' internal notes are not shown. Center retains user replies, assignment and final closure. V6 preserves membership state/version/audit and earlier case history. No email delivery is implied.

Run the existing NextVoice API/UI and NextLife portal Docker services; this workspace does not require a separate database or identity service. Reproducible local acceptance is provided by NextConfig `scripts/check-nextvoice-response.py`.

## NextAI-Verwaltungsintegration

Die Seite `/nextai` verwaltet Providers, Models und Connections über die eigenständige NextAI-API. Lesen erfordert `nextai.view`, Änderungen und Tests `nextai.manage`, jeweils mit Institutionsbereich. Englisch, Türkisch, Deutsch und Arabisch nutzen die gemeinsame Sprachauswahl und arabisches RTL. Die bisherige Antwortassistenz bleibt erhalten. Betrieb und Gateway-Vertrag sind in der NextAI-Architektur dokumentiert.
