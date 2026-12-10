# NextLife · Localization standard

[English](LOCALIZATION.md) · [Türkçe](LOCALIZATION.tr.md) · [Deutsch](LOCALIZATION.de.md) · [العربية](LOCALIZATION.ar.md) · [Kurmancî](LOCALIZATION.ku.md) · [Español](LOCALIZATION.es.md) · [简体中文](LOCALIZATION.zh.md) · [日本語](LOCALIZATION.ja.md)

English is the canonical, default and fallback language. Start every new document in English, Turkish and German. Preserve the other supported editions and complete them in later translation passes. When a translated target exists, links should stay in the reader’s language.

| Language | Role |
| --- | --- |
| English | Canonical source, default and fallback |
| Turkish | Required for first publication |
| German | Required for first publication |
| Arabic, Kurmanji, Spanish, Simplified Chinese, Japanese | Preserved; complete in subsequent translation passes |

Keep stable English topic slugs and file base names; use language suffixes beside the canonical file, not separate topic folders. When the English source changes, keep existing translations, update them or mark them as stale. If a same-language target does not exist yet, clearly label any English fallback. These are documentation and publishing defaults; existing application-language settings are not changed.

[Next Agora](https://github.com/human-centered-computing/nextagora/blob/main/LANGUAGE-STANDARD.md)

## Module names

Use each module’s official name without spaces and with its original capitalization, for example `NextHumanAI`, `NextCouncil`, and `NextApproval`. On first mention in prose, identify it explicitly as a module, for example “the NextHumanAI module.” Later mentions and diagram nodes may use the official name alone. Do not rename repositories, source paths, runtime identifiers, or previously approved cover lettering to apply this editorial rule.
