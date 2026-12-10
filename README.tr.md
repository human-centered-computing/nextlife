# NextLife

[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Cover gallery](docs/IMAGES.md)

![Yapay zekâ çağında, insan için birlikte.](docs/images/cover-tr.webp)

*İnsanlar iplikleri birlikte dokuyor. İpliklerin içindeki ışık, yapay zekânın ortak işe kattığı fikirleri, soruları ve itirazları temsil ediyor. Dokumanın köprüye dönüşmesi, bu ortak emeğin insan hayatına dokunmasını anlatıyor.*

## NextLife nedir?

**Yapay zekâ çağında, insan için birlikte.** NextLife ana projenin çatısıdır: insan ve yapay zekâ birlikte çalışır, fikirleri insan faydasına dönüştürür ve bu faydayı sonuçlarla gösterir. Bir iyilik hareketi olarak katkıları kimin sunduğuna göre değil, insana ne sağladığına göre değerlendiririz.

## Next Life Sürdürülebilir Yaşam Döngüsü

![Next Agora’dan Next Report’a sekiz adım, ana dönüş oku ve koşullu Next Support geri bildirim döngüsü.](docs/images/lifecycle-tr.svg)

1. **[Next Agora](https://github.com/human-centered-computing/nextagora):** Fikirleri özgürce tartış, sına; karşı örneklerle geliştir.
2. **[Human-Centered Universe](https://github.com/human-centered-computing/human-centered-universe):** İsteğe bağlı fikir laboratuvarı. Uygun fikirleri hikâyeye dönüştür ve varsayımları senaryoda sına. Agora’dan doğrudan Roadmap’e de geçilebilir. Senaryo, gerçek faydanın kanıtı değildir.
3. **[Next Roadmap](https://github.com/human-centered-computing/nextroadmap):** İnsana ne sağlayacağını ve bunu nasıl yapacağını belirle. Hangi modüllerin geliştirileceğini, NextLife’a nasıl bağlanacağını ve hangi açık kaynakların kullanılacağını kararlaştır.
4. **[Next Project](https://github.com/human-centered-computing/nextproject):** Yol haritasını kapsamı, sorumluları ve teslim ölçütleri belirli bir projeye dönüştür.
5. **[Next Developer](https://github.com/human-centered-computing/nextdeveloper):** Geliştir, ilgili onaylarla kullanıma al ve iyileştirmeye devam et.
6. **[Next Voice](https://github.com/human-centered-computing/nextlife-framework/tree/main/NextVoice):** İnsanların kullanım deneyimlerini, sorunlarını ve önerilerini dinle.
7. **[Next Result](https://github.com/human-centered-computing/nextlife-framework/tree/main/NextResult):** Beklenen faydayla gerçekleşen sonucu karşılaştır. Kime ne fayda sağlandığını ve bunu nasıl bildiğimizi göster.
8. **Next Report:** Sonuçları, kanıtları ve sınırlılıkları şeffafça raporla; kişisel verileri koru. Öğrenilenleri Next Agora’ya geri taşı.

**Next Support.** Next Support dokuzuncu adım değil, Next Developer’a bağlı bir geri bildirim döngüsüdür. Yapay zekâ destekli bir bildirim geldiğinde inceleme ve gerekiyorsa iyileştirme başlar; bildirim yoksa bu döngü başlatılmaz. Bu tetikleme gerekli onayların yerine geçmez.

Bu akış bir çalışma çerçevesidir; tüm bağlantıların bugün çalıştığı anlamına gelmez.

## Uygulama kabuğu ve Framework

[NextLife Framework](https://github.com/human-centered-computing/nextlife-framework) ekosistemin teknik mimarisini tanımlar; bu depo ise [Dockerfile](Dockerfile) üzerinden NextDesign’ın sürümlü ön yüz imajını kullanan uygulama kabuğudur. Modüller kendi kaynaklarını ve yaşam döngülerini korur.

**[GitHub kurulum rehberi](docs/DEPLOYMENT.tr.md)** - NextCode central source / NextConfig institution configuration.

> Ön yüz NextDesign’da geliştirilir; bu depo ortak uygulama kabuğunu paketler. Kurum ayarları NextConfig’te kalır.
>
> [Kaynak tanım](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextLife/README.tr.md)

- **Bağımsız ürün deposu:** [NextLife](https://github.com/human-centered-computing/nextlife)

Bu modül ayrı kurulur ve ortak NextID girişini kullanır. Harran ayarları ve marka dosyaları yalnızca özel NextConfig deposunun harran.edu.tr dizininden okunur. 30 Kasım 2026 tarihinde yerel giriş ve servis kontrolleri yapıldı. Gerçek kullanıcılar ve canlı veriler taşınmadı; canlı sisteme geçiş yapılmadı. Ayrıntılar ve kaynak geçmişi için İngilizce README ile migration-provenance.json dosyasına bakın.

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
