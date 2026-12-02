# NextLife’ı başka bilgisayarda veya sunucuda çalıştırma

[English](DEPLOYMENT.md) · [Türkçe](DEPLOYMENT.tr.md) · [Deutsch](DEPLOYMENT.de.md) · [العربية](DEPLOYMENT.ar.md)

Bu rehber GitHub’a kaydedilmiş kaynaklarla yerel temel kurulum içindir. Sabit commit sonrasındaki yeni değişiklikler
kendiliğinden dahil olmaz. Uzak sunucuya kurulum ve üretim kabulü ayrıca yapılmalıdır. Komutlar Bash içindir;
Windows’ta Docker bağlantısı açık WSL2 kullanın. İşlemlere iki deponun yan yana klonlanacağı boş bir dizinde başlayın.

## Gerekenler ve depo düzeni

Git, Python 3.10+, OpenSSL, Bash, Docker Engine/Desktop, Buildx ve güncel Compose eklentisi gerekir.
`additional_contexts` ve `!reset` desteklenmelidir; Compose 2.24.4 veya üzerini kullanın. Eski `docker-compose`
yerine `docker compose` çalıştırın. Node ve Java derlemeleri konteyner içinde yapılır.

Özel HCC depolarına okuma yetkisi ve çalışan GitHub SSH erişimi gerekir. İlk derlemede imaj kayıt servislerine,
Maven/npm ve özgün kaynaklara internet erişimi gerekir. Git’in çevrimdışı çalışması bağımlılıkların veya AI
modelinin çevrimdışı hazır olduğu anlamına gelmez. Kapasite seçilen modüllere bağlıdır; Keycloak kaynak
derlemesi ve isteğe bağlı AI modelleri yalnız arayüzden daha fazla bellek/disk ister. Asgari donanım ölçümü yapılmadı.

| Konum | İçerik |
|---|---|
| `nextcode/<UygulamaAdı>/` | NextLife, NextID ve diğer uygulamaların kodları |
| `nextconfig/harran.edu.tr/` | Kurumun Compose, alan adı, rol/realm ve açık çalışma ayarları |
| `nextopensource/Core/<Bileşen>/source` | Özgün açık kaynak, sabit sürüm ve lisanslar |
| Git dışındaki `.runtime`, Docker birimleri ve gizli bilgi deposu | Parolalar, anahtarlar, kullanıcılar, veriler, yedekler |

**GitHub klonu mevcut kullanıcıları, şifreleri, MFA’yı, kayıtları veya dosyaları taşımaz.** Bunlar için veritabanı
ve gerekli gizli bilgilerin kontrollü yedek/geri yüklemesi gerekir. Gerçek parolaları Git’e veya Dockerfile’a koymayın.

## 1. Klonla ve sürümleri sabitle

```bash
git clone git@github.com:human-centered-computing/nextcode.git nextcode
git clone git@github.com:human-centered-computing/nextconfig.git nextconfig
NEXTCODE_REVISION="$(git -C nextcode rev-parse HEAD)"
NEXTCONFIG_REVISION="$(git -C nextconfig rev-parse HEAD)"
git -C nextcode checkout --detach "$NEXTCODE_REVISION"
git -C nextconfig checkout --detach "$NEXTCONFIG_REVISION"
```

Sunucuda gözden geçirilmiş commit veya sürüm kullanın; iki tam SHA’yı kurulum kaydına yazın. Yukarıdaki
komutlar klonlanan sürümü sabitler; bağımsız üretim onayı yerine geçmez.

## 2. NextID’yi Core kaynağından derle

NextID’nin `core.lock` dosyası NextOpenSource/Core içindeki sabit Keycloak kaynağını gösterir. Özel HCC
HTTPS adresine host üzerinden SSH ile erişmek için, kurumun onayladığı alternatif bir kimlik yardımcınız yoksa:

```bash
git config --global url."git@github.com:human-centered-computing/".insteadOf "https://github.com/human-centered-computing/"
cd nextcode/NextID
bash scripts/fetch-core.sh
bash scripts/build-local.sh
cd ../..
```

İlk komut bu kullanıcının HCC HTTPS adreslerini SSH’ye yönlendirir. Kaynak alma aracı commit/ağaç kaydını
doğrular; Git kimlik bilgileri olmadan kaynak dışa aktarır. Mevcut dışa aktarımın üzerine yazmaz. Derleme
`nextid-core:26.8.2-local` ve `nextid:26.8.2-local` imajlarını oluşturur. Kaynak/lisans kayıtlarını koruyun.
Derleme uzun sürebilir; bu rehber için ikinci fiziksel bilgisayarda yeniden yapılmadı.

Aşağıdaki Compose ek dosyası bu hazır ürünü kullanır; özel Git anahtarının Docker derlemesine girmesini önler.
Yerel imajları görebilen varsayılan Docker derleyicisini kullanın. Ayrı/uzak derleyici için onaylı imaj
aktarımı veya kayıt servisi gerekir.

## 3. Temel kurulumu NextCode’dan hazırla

İki klonun üst dizininde:

```bash
python3 nextconfig/scripts/prepare-deployment.py \
  --nextcode-root "$PWD/nextcode" --nextcode-revision "$NEXTCODE_REVISION" \
  --module NextID --module NextLife --module NextLog --module NextRole \
  --module NextSupport --module NextOrg --module NextVoice
```

Bu mod tam commit’i, temiz kaynak dizinini, uygulama kayıtlarını ve Dockerfile’ları denetler. Yeni yerel
gizli bilgiler yalnız bir kez oluşturulur; mevcutlar korunur. Gerçek merkezi kaynak sürümü her modülün
`.runtime/source-revisions.json` dosyasına yazılır. Gerçek kurulumun `docker compose config` çıktısını
paylaşmayın; çözülmüş gizli değerler içerebilir. Eski toplu başlatıcı daha geniş modül hazırlığı yapar;
bu rehberdeki seçili komutlar sürüm ve modül kapsamını açık tutar.

## 4. Kimliği ve temel modülleri başlat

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

Ağı yalnız yoksa oluşturun. NextID’nin üç komutunda da ek Compose dosyasını kullanın. `institution-init`
başarısızsa devam etmeden nedenini inceleyin. Bu hazırlıkta `HCC_SKIP_PREPARE=1` değerini koruyun;
otomatik genel hazırlık eski bağımsız depo kaynak moduna döner. `down -v` kalıcı verileri siler; kullanmayın.

## 5. Yerel alan adları, sertifika ve ilk giriş

```bash
cd nextconfig/harran.edu.tr
bash install-local.command
cd ../..
```

İşletim sistemi yöneticisi izni gerekir. Araç hosts kayıtlarını, macOS’ta sertifika güvenini ekler.
Linux’ta `.runtime/tls/identity.crt` açık sertifikasını dağıtımın onaylı CA deposuna ekleyip güncelleyin;
tarayıcı ayrı depo kullanabilir. Windows tarayıcısı için Windows hosts ve sertifika deposu da ayarlanmalıdır.
Sertifika parmak izini güvenilir operatör kanalıyla karşılaştırın. TLS doğrulamasını kapatmayın; özel `.key`
dosyalarını istemcilere vermeyin. Yerel hosts kaydı genel DNS’i değiştirmez.

Adresler `https://nextlife.harran.edu.tr` ve `https://nextid.harran.edu.tr` olur. Yeni kurulumda `harran-admin`
yalnız yoksa oluşturulur; ilk bilgiler `nextconfig/harran.edu.tr/.runtime/initial-admin.env` içindedir.
NextID bootstrap yönetim bilgileri `NextID/deployment/.runtime/nextid.env` içindedir. Makinede özel olarak
okuyun, normal ilk parola/MFA adımlarını tamamlayın. Eski `muratdelen` kimliği ve MFA’sı klonla oluşmaz:
kimlik veritabanını kontrollü geri yükleyin veya hesabı NextID’de oluşturup doğrulayın.

## 6. İsteğe bağlı NextCode Git ve otomatik giriş

Kimlik ve temel ağ geçidi çalıştıktan sonra:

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

Son araç mevcut ve doğrulanmış `muratdelen` hesabı ile kurumun yönetici yetkisi onayını gerektirir.
Güvenilen `NEXTCODE_SUPERADMIN` rolünü bağlar; parola ve MFA’yı değiştirmez, diğer hesapları yükseltmez.
Menü sağlık ve yetki doğrulanınca görünür. Ayrı yerel kurtarma hesabının bilgileri Git dışındaki
`.runtime/local-admin.json` dosyasındadır. İlk yerel Git deposu boştur: sabit kaynak commit’inden açıkça
onaylanan `feat/initial-import` dalını oluşturup `tools/sync_git.py save-local --branch feat/initial-import`
ile kaydedin; Git arayüzünde o dalı seçin. Mevcut ana dalın üzerine zorla yazmayın.
[Ayrıntılı işletim](https://github.com/human-centered-computing/nextcode/blob/main/docs/OPERATIONS.md).

## Diğer modüller, sunucu ve veri taşıma

Ek modülü aynı NextCode commit’iyle ayrıca hazırlayın. Yalnız çalışan, yetkili modüller görünür.
NextContribution için kapsamlı yönetici token’ı yerine ayrı fabrika/imza kimlik birimleri gerekir.
NextLedger ayrıca başlatılmış CometBFT durumu ve gözden geçirilmiş imza malzemesi ister. NextAI modelleri,
sağlayıcı onayı ve anahtarları ayrıdır; bu rehber otomatik dış işlem veya AI modeli etkinleştirmez.
Tam çevrimdışı fabrika ve önceki onay/sürüm/doğrulama açıkları bu kurulumla çözülmüş sayılmaz.

Sunucuda yetkili DNS ve geçerli TLS sağlayın. `deployment/domains.json` tek başına alan adı taşıması değildir:
NextLife ağ geçidi/katalog, tüm modül runtime adresleri, NextID hostname/realm istemcileri, callback/logout
adresleri ve audience/kurum claim’leri, NextCode ROOT_URL/SSH/CA ve NextID callback’i birlikte gözden geçirilir.
Yalnız onaylı ağ geçidi/SSH uçları açılır; veritabanları ve iç API’ler özel kalır. Yerel deneme anahtarlarını
sunucuya yayımlamayın. Yeni kurum için ayrı kurum yapılandırması gerekir; Harran’ın adlarını izinsiz sunucuya yönlendirmeyin.

```bash
python3 nextconfig/scripts/check-domain-deployment.py --resolve-local
python3 nextconfig/scripts/check-module-menu.py
```

İlk kontrol TLS’yi kapatmadan yerel hedefi çözer. Tarayıcıda giriş/çıkış, yetki, izinli bir kayıt işlemi ve
izinsiz hesapta ret de doğrulanır. Yeşil sağlık adresi tek başına tam entegrasyon kanıtı değildir.

Taşımada NextID PostgreSQL (kullanıcı/parola özetleri/MFA), modül veritabanları, Forgejo’nun veri+yapılandırma
birimleri, yüklenen dosyalar, gerekiyorsa ledger/imza durumu ve bunları açan gizli bilgiler birlikte ele alınır.
Tutarlı veritabanı dökümü veya durdurulmuş servis anlık kopyası alın; ayrı ortamda şifreleyip **yeni birimlere**
geri dönüşü sınayın. Çalışan SQLite dosyasını tutarlılık yöntemi olmadan kopyalamayın. Aynı diskteki Docker
birimi ve `.runtime` tek başına felaket kurtarma yedeği değildir. Aktif verilerin üzerine deneme geri yüklemesi yapmayın.

Mevcut kurulumun realm/veritabanı, imza anahtarları ve `.runtime` bilgileri korunur. Güncellemeden önce kaynak
SHA’ları, imaj kimlikleri, birim eşlemesi ve şema sürümü kaydedilir, yedek alınır ve göçler incelenir.
Eski imaja dönmek veritabanı göçünü geri almaz; uyumlu yedek ve onay gerekir.

Doğrulama: kaynak seçici testleri, yeni geçici dizinde hazırlık, Compose modeli/ek dosyası ve Python/JSON
kontrolleri. Önceki yerel giriş/menü/Git kanıtları VALIDATION.md içindedir. Tam yeni Keycloak derlemesi ve
uzak üretim kurulumu tekrar yapılmadı; hedef makinenin kabul işi olarak kalır.

[Docker kurulumu](https://docs.docker.com/engine/install/) · [Compose](https://docs.docker.com/compose/install/)
