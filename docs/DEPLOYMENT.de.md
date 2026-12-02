# NextLife auf einem anderen Computer oder Server

[English](DEPLOYMENT.md) · [Türkçe](DEPLOYMENT.tr.md) · [Deutsch](DEPLOYMENT.de.md) · [العربية](DEPLOYMENT.ar.md)

Lokalisierte Betriebsübersicht; vollständige Befehle stehen im englischen und türkischen Leitfaden.
Anwendungscode liegt in `nextcode/<ApplicationName>/`, Institutionskonfiguration in `nextconfig/harran.edu.tr/`
und unveränderter Drittanbieterquellcode in NextOpenSource/Core. Ein Git-Klon überträgt keine Benutzer,
Passwort-Hashes, MFA, Datensätze oder Uploads. Laufende Gemini-Änderungen werden nicht automatisch übernommen.

Benötigt: Git, Python 3.10+, OpenSSL, Bash, Docker/Buildx und Compose 2.24.4+; unter Windows WSL2 verwenden.
Private HCC-Repositories benötigen genehmigten SSH-Zugriff. Erste Builds brauchen Registry-/Paket-Zugriff.
Beide Repositories nebeneinander klonen und ihre exakten Commit-SHAs festhalten. Keycloak zuerst auf dem
Host aus dem gesperrten Core-Export bauen; keine privaten Git-Schlüssel in Docker-Builds übertragen.

Mit `prepare-deployment.py --nextcode-root <Pfad> --nextcode-revision <vollständiger SHA>` die ausgewählten
Basismodule vorbereiten. Der Quellbaum muss sauber sein. NextID mit `compose.prebuilt-product.yaml`
starten, danach die Basismodule mit `HCC_SKIP_PREPARE=1`. Lokale Hosts und das öffentliche Zertifikat
administrativ einrichten; niemals TLS-Prüfung abschalten. Der erste Administrator wird lokal angelegt;
eine bestehende Identität muss wiederhergestellt oder regulär eingerichtet werden.

NextCode-Git/NextID-SSO ist optional. Die muratdelen-Administratorzuordnung setzt ein vorhandenes,
verifiziertes Konto und ausdrückliche Institutionsfreigabe voraus. Andere Konten werden nicht befördert.
Harran-Domänen sind ein Institutionsprofil; Server-DNS/TLS, Callback-/Issuer-Adressen, Firewall und
Zugriff müssen gemeinsam geprüft werden. Interne APIs/Datenbanken bleiben privat.

Datenbanken, Forgejo-Daten und -Konfiguration, Uploads, Laufzeitgeheimnisse sowie gegebenenfalls Ledger-
und Signaturdaten konsistent und verschlüsselt auf separatem Speicher sichern. Wiederherstellung in neue
Volumes testen. `down -v` löscht Daten. Ein Image-Rollback setzt Datenbankschemata nicht zurück.
Validiert wurden Vorbereitung/Modelle und vorhandene lokale Integration; kein vollständiger Neubuild
auf einem zweiten Rechner und keine entfernte Produktionsfreigabe. Die vollständige deutsche Übersetzung
bleibt offen; Englisch ist maßgeblich.
