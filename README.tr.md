# NextLife

[English](README.md) · [Deutsch](README.de.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md)

**[GitHub kurulum rehberi](docs/DEPLOYMENT.tr.md)** - NextCode central source / NextConfig institution configuration.

> Ön yüz NextDesign’da geliştirilir; bu depo ortak uygulama kabuğunu paketler. Kurum ayarları NextConfig’te kalır.
>
> [Kaynak tanım](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextLife/README.tr.md)

- **Bağımsız ürün deposu:** [NextLife](https://github.com/human-centered-computing/nextlife)

Bu modül ayrı kurulur ve ortak NextID girişini kullanır. Harran ayarları ve marka dosyaları yalnızca özel NextConfig deposunun harran.edu.tr dizininden okunur. 30 Kasım 2026 tarihinde yerel giriş ve servis kontrolleri yapıldı. Gerçek kullanıcılar ve canlı veriler taşınmadı; canlı sisteme geçiş yapılmadı. Ayrıntılar ve kaynak geçmişi için İngilizce README ile migration-provenance.json dosyasına bakın.

## NextLife nedir?

**Yapay zekâ çağında, insan için birlikte.**

NextLife, insan ve yapay zekâ ortaklığıyla fikirleri insan faydasına dönüştürmeyi amaçlayan bir ekosistemdir. **Bir iyilik hareketi** olarak, bir işin tamamlanmasıyla insana gerçekten fayda sağlamasını ayrı değerlendirir. Bu depo ortak uygulama kabuğunun ürün deposudur; ekosistemdeki modüller kendi kaynaklarına ve yaşam döngülerine sahiptir.

### Fikirden insan faydasına

1. [Next Agora](https://github.com/human-centered-computing/nextagora): ihtiyacı ve fikri tartış, sına, geliştir.
2. [Human-Centered Universe](https://github.com/human-centered-computing/human-centered-universe): uygun fikirleri hikâyeye dönüştürüp varsayımlarını sına. Next Agora ve Next Roadmap’i destekleyen isteğe bağlı bir fikir laboratuvarıdır. Bir fikir Agora’dan doğrudan Roadmap’e de geçebilir. Hikâye bir düşünce deneyidir, gerçek etki kanıtı değildir.
3. [Next Roadmap](https://github.com/human-centered-computing/nextroadmap): insana ne ve nasıl fayda sağlanacağını, hangi modüllerin geliştirileceğini, NextLife’la nasıl bağlanacaklarını ve hangi açık kaynakların yeniden kullanılabileceğini belirle.
4. [Next Project](https://github.com/human-centered-computing/nextproject): yetkilendirilen planı görevleri, sahipleri ve teslim ölçütleri olan bir projeye dönüştür.
5. [Next Developer](https://github.com/human-centered-computing/nextdeveloper): geliştir ve ayrı dağıtım onayıyla kullanıma al.
6. [NextResult](https://github.com/human-centered-computing/nextlife-framework/tree/main/NextResult): [NextVoice](https://github.com/human-centered-computing/nextlife-framework/tree/main/NextVoice) geri bildirimini diğer ölçümlerle birlikte değerlendir; kime ne fayda sağlandığını ve hangi yüklerin doğduğunu Agora’ya geri taşı.

Bu akış bir tasarım ve çalışma çerçevesidir, tüm bağlantıların bugün çalıştığını göstermez.

### Bu ürünün modüllerle ilişkisi

Ortak arayüz ve menü NextLife kabuğunda birleşir. Ön yüzün kaynağı [NextDesign](https://github.com/human-centered-computing/nextdesign), ortak teknik tanımlar [Framework](https://github.com/human-centered-computing/nextlife-framework), kurum ayarları NextConfig kapsamındadır. [Bu deponun Dockerfile’ı](Dockerfile) NextDesign imajını temel alır. Aşağıdaki katalog modül sorumluluklarını açıklar; katalogda yer almak bir modülün canlıya alındığı anlamına gelmez.

## Module Portfolios

Aşağıdaki yedi ana başlık, onaylanmış 45 modül ve uzmanlık çalışma alanını düzenler. Her klasörde modül başına bir Markdown dosyası, bağımsız depo bağlantısı ve sorumluluk bulunur. Uygulama kodu kopyalanmamıştır.

| Portfolio | Modules / Workspaces | Scope |
|---|---:|---|
| [Identity & Organization](Identity-and-Organization/README.tr.md) | 5 | Kişiselleştirilmiş erişim, kimlik, yetki ve kurumsal ilişkiler. |
| [Data & Knowledge](Data-and-Knowledge/README.tr.md) | 9 | Veriyi toplama, bütünleştirme, yönetme, saklama, arama ve bilgiye dönüştürme. |
| [Workflow & Communication](Workflow-and-Communication/README.tr.md) | 7 | Yetkili işleri, hizmetleri ve iletişimi koordine etme. |
| [Human-Centered Transformation](Human-Centered-Transformation/README.tr.md) | 6 | İnsan katılımı, dönüşüm, araştırma, katkı ve gerçekleşen faydanın kanıtı. |
| [Artificial Intelligence & Analytics](Artificial-Intelligence-and-Analytics/README.tr.md) | 4 | Sorumlu yapay zekâ, insan merkezli değerlendirme, gösterge panelleri ve raporlama. |
| [Security & Governance](Security-and-Governance/README.tr.md) | 6 | Bağımsız doğrulama, yönetişim, işletim kanıtları ve izlenebilirlik. |
| [Software Factory](Software-Factory/README.tr.md) | 8 | İnsan–AI yazılım teslimi, planlama, teknik tasarım, sürüm yönetimi, işletime hazırlık ve yapılandırma. |
| **Total** | **45** | |

[Onaylı sorumluluk analizi](https://github.com/human-centered-computing/nextroadmap/blob/main/NextLife-Framework/MODULE-RESPONSIBILITIES.tr.md) · [PR #37](https://github.com/human-centered-computing/nextroadmap/pull/37)

Yalnız navigasyon ve sorumluluk özeti. Kaynak kod, sürüm ve uygulamalar bağımsız ürün depolarında kalır. Onaylı NLF-A02 analizi sorumluluk ve sınırların esas kaydıdır; bu katalog geliştirme veya dağıtım yetkisi vermez.

## Kaynak ve Docker komutları

Bu bağımsız depo uygulama kabuğunun paketlemesini taşır; ön yüz NextDesign’da geliştirilir. Framework tanım ve mimari başvurusudur. Harran ayarları NextConfig altından alınır.

```bash
docker build -t hcc/nextlife:local .
cd ../nextconfig/harran.edu.tr/NextLife
./run.sh up -d --build
# Hazırlık sonrası eşdeğer Docker komutu:
docker compose --env-file .runtime/deployment.env -f docker-compose.yml up -d --build
```

Parolalar ve TLS anahtarları Git'e veya imaja yazılmaz. Her modül ayrı proje/veritabanı yaşam döngüsüne sahiptir; ortak giriş NextID üzerinden yapılır.

## Alan adıyla yerel çalıştırma

```bash
cd ../nextconfig/harran.edu.tr/NextLife
./run.sh up -d --build
```

Tüm kaynaklar sabitlenmiş HCC depo sürümlerinden alınır; eski NETXLIFE klasörü çalışma bağımlılığı değildir. Yerel alan adı ve sertifika kurulumundaki yönetici adımı NextConfig içinde açıklanır. Yeni adresler https://nextlife.harran.edu.tr ve https://nextid.harran.edu.tr olacaktır.

## Module URL standard

Modül giriş adresi, yapılandırılmış NextLife adresi ve küçük harfli modül kimliğinden oluşur: `/nextrole`, `/nextlog`, `/nextsupport`, `/nextvoice`, `/nextorg`. Menü bu biçimi kullanır. Henüz uygulanmayan modüller hazırlık ekranı olarak kalır ve aktif ilan edilmez. NextID ortak arayüz içindedir; hesap güvenliği ve gelişmiş kimlik yönetimi kimlik servisinde açılır. Modül bağlantıları `links`, servis adresleri `serviceLinks` alanındadır. Servisler bağımsız kurulur.

### Center message recipients (2026-12-01)

The responsible selector prefers the current assignment, then the original submitted unit/program. Center may change it to an active NextOrg target. Direct response/resolution uses the user-visible message; forwarding uses a separate UNIT-addressed message. Owner history exposes routing status and target but redacts the unit-only body. Existing historical messages remain submitter-visible through migration V5. Unit messages are stored with the case/recipient snapshot; this does not send email or grant unit staff access.

### NextVoiceResponse / unit representatives

`/nextvoiceresponse` is a representative workspace of the NextVoice domain. Center manages registered NextID users under the exact `nextvoice.center.representatives` permission, plus Center view/institution scope. Active unit membership is a scoped resource authorization: it grants only that unit's currently assigned cases and support notes to Center, never institution-wide Center or identity-administrator access. Deactivation and reassignment are checked on each request. Support notes are CENTER-addressed and omitted from owner APIs. Other units' internal notes are not shown. Center retains user replies, assignment and final closure. V6 preserves membership state/version/audit and earlier case history. No email delivery is implied.

Run the existing NextVoice API/UI and NextLife portal Docker services; this workspace does not require a separate database or identity service. Reproducible local acceptance is provided by NextConfig `scripts/check-nextvoice-response.py`.

## NextAI yönetim entegrasyonu

`/nextai` ekranı Providers, Models ve Connections kayıtlarını bağımsız NextAI API üzerinden yönetir. Okuma için `nextai.view`, kayıt ve test için `nextai.manage` ve kurum kapsamı gerekir. Türkçe, İngilizce, Almanca ve Arapça kaynaklar ortak dil seçimini ve Arapça RTL düzenini kullanır. Mevcut yanıt desteği korunur. Kurulum ve gateway sözleşmesi NextAI mimari dokümanındadır.
