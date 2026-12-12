# NextLife Setup / Kurulum

> **Güncel kurulum girişi:** [NextLife Setup](https://human-centered-computing.github.io/NextSetup/). Bu dosya önceki pilot yönergelerini başvuru için saklar.

**Durum:** Temiz kurulum kabul kılavuzu. Docker'ın çalışması ilk adımdır. GitHub Container Registry (GHCR) imajını indirebilmek ayrı bir adımdır. Bu kılavuz, Harran profilinin hazır imajlarla tek komutta uçtan uca kurulduğunu henüz doğrulamaz.

**Profil kapsamı:** Default ve Harran [aynı 16 NextLife modülünü](examples/default/modules.target.json) hedefler. Default kendi alan adı ve kurumdan bağımsız boş yapılandırmayla başlar; Harran yetkili NextConfig profiline göre yapılandırılır. Harran’a ait kullanıcılar, veriler ve erişim bilgileri Default’a alınmaz. Bu kılavuzda doğrulanmış çekirdek pilot, hedeflenen tam Default kurulumu değildir.

## NextLife Kurulum Gereksinimleri

NextLife'ı kurmadan önce cihazınızda veya sunucunuzda **Docker motoru**, **Docker CLI** ve **Docker Compose v2** hazır olmalı. Linux konteynerlerini çalıştırabilmeli ve seçili NextLife sürümünün imaj mimarisini desteklemeli. Docker hazırsa işletim sisteminize ait aşağıdaki adımları atlayıp ortak kurulum bölümüne geçin.

### Docker Gereksinimleri

#### macOS

- İşlemcinize uygun **Docker Desktop** paketini indirin: Apple silicon veya Intel.
- Docker'ın desteklediği bir macOS sürümü ve en az **4 GB toplam RAM** gerekir. Desteklenen macOS sürümleri için güncel kurulum sayfasına bakın.
- Docker Desktop'ı açın ve motorun çalışmasını bekleyin. Apple silicon için Docker Desktop'ın bulunması, bu kılavuzdaki `amd64` pilotunun o mimaride doğrulandığı anlamına gelmez.
- Resmî kaynak: [macOS için Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/).

#### Windows

- Microsoft desteği süren ve Docker'ın desteklediği **Windows 10/11 64 bit** sürümünü, işlemciye uygun **Docker Desktop** paketini ve **Linux containers** modunu kullanın.
- Önerilen yol **WSL 2**: kurulumdan önce donanım sanallaştırmasını BIOS/UEFI'de etkinleştirin; 64 bit SLAT desteği, en az **8 GB RAM** ve **WSL 2.1.5 veya daha yeni sürüm** gerekir. Docker Desktop'ın WSL 2 motorunu kullanmasını sağlayın.
- Bu kılavuzdaki Bash komutu için bir WSL Linux dağıtımında terminal açın; Docker Desktop'ta o dağıtımla entegrasyonu etkinleştirin. NextLife Bash kurucusunu doğrudan PowerShell'e yapıştırmayın. Docker Desktop, Windows Server için desteklenmez; bu Linux konteynerleri için desteklenen bir Linux sunucu veya VM kullanın.
- Resmî kaynaklar: [Windows için Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/), [Docker ve WSL 2](https://docs.docker.com/desktop/features/wsl/), [WSL sürüm önerileri](https://docs.docker.com/desktop/features/wsl/best-practices/).

#### Linux bilgisayar veya sunucu

- Docker'ın desteklediği dağıtım ve sürüme uygun olarak **Docker Engine**, **Docker CLI** ve **Docker Compose eklentisini** kurun. Sunucuda Docker Desktop gerekmez.
- Docker servisi çalışmalı ve komutu çalıştıran kullanıcı Docker motoruna erişebilmeli. Docker'ı kullanmak için uygulama verilerinin izinlerini gevşetmeyin.
- Linux masaüstünde Docker Desktop isteğe bağlıdır. Bu yolu seçerseniz kendi dağıtım desteğini, sanallaştırma/KVM ve en az **4 GB RAM** gereksinimlerini kontrol edin.
- Resmî kaynaklar: [Docker Engine](https://docs.docker.com/engine/install/), [Linux Compose eklentisi](https://docs.docker.com/compose/install/linux/), [Linux için Docker Desktop](https://docs.docker.com/desktop/setup/install/linux/).

#### Tüm ortamlar için

- **Mimari:** Bu yerel pilot `linux/amd64` üzerinde doğrulandı; diğer mimariler için seçili imajlar ayrı sınanmalı. Docker Engine'in başka bir mimaride kurulabilmesi, NextLife imajının da desteklendiği anlamına gelmez.
- **Araçlar ve ağ:** Mevcut kurulum paketi için terminalde Git, Bash, curl ve OpenSSL bulunsun. GitHub, GHCR ve Docker Hub'a ağ erişimi, imajları ve yeni veri birimlerini saklayacak boş disk alanı gerekir. Özel imajlar için yetkili GHCR oturumu gerekir.
- **Yerel portlar:** Yerel pilot için 18780 ve 18781 boş olmalı. Alan adıyla kurulumun DNS ve HTTPS koşulları ayrı bölümde yer alır.
- **Kaynak sınırı:** Yukarıdaki RAM rakamları Docker Desktop gereksinimidir; tüm NextLife modüllerinin kapasite gereksinimi değildir. Kullanılacak modüllerin disk ve bellek ihtiyacı ayrıca ölçülmelidir.

---

## NextLife Kurulumu (Docker hazırsa)

### 1. Docker hazırsa: önce yerel ön kontrol

Terminalde Docker motorunun çalıştığını ve Docker Compose'un kullanılabildiğini kontrol edin. Kurulum adımları işletim sistemine göre ayrılmaz.

```sh
docker version --format '{{.Server.Os}}/{{.Server.Arch}}'
docker compose version
```

İlk komut Docker sunucusunun türünü ve mimarisini gösterir. Bu pilot Linux konteynerleriyle `linux/amd64` (veya `linux/x86_64`) için doğrulandı; diğer mimariler için imaj uyumluluğu ayrıca doğrulanmalı. İkinci komut Compose sürümünü göstermeli. Bu adım konteyner açmaz, kod derlemez ve veri değiştirmez.

### 2. Kurum profilinizi seçin

Docker ön kontrolü geçince aşağıdaki **üç yoldan yalnızca birini** seçin. Kullanacağınız profil dışında başka kurum ayarını almayın. NextDesign tanı testini çalıştırmak veya tekrar etmek gerekmez. Bir profilin okunabilmesi, o profile ait hizmetlerin kurulduğunu veya imajları indirme izniniz olduğunu göstermez.

| Seçenek | Nereden alınır? | Şu an ne yapılabilir? |
| --- | --- | --- |
| **Kurum hesabım yok / Varsayılan** | [Herkese açık NextLife varsayılan örneği](https://github.com/human-centered-computing/nextlife/tree/main/examples/default). Özel NextConfig'teki profil adı `muratdelen.com`; alan adına bağlanmak gerekmez. | Profil, boş modül listesi ve standart veri dosyaları okunabilir ve kopyalanabilir. Özel depo veya kurum kimliği gerekmez. Hazır imajlarla tek komutluk tam kurulum henüz doğrulanmadı. |
| **Harran profiline yetkim var** | [NextConfig / harran.edu.tr](https://github.com/human-centered-computing/nextconfig/tree/main/harran.edu.tr). Önce GitHub hesabınızla bu klasörü açabildiğinizi kontrol edin; sonra seçili sürüm imajlarına çekme erişimini ayrı sınayın. | Kurum ayarları kurumun yetkili erişimi altında alınır. Hazır imajlardan kurulum için gerekli sürüm listesi, ayrı veri birimleriyle başlangıç ve giriş testi doğrulanmadan mevcut servisleri değiştirmeyin. |
| **Şanlıurfa Belediyesi profiline yetkim var** | [NextConfig / sanliurfa.bel.tr](https://github.com/human-centered-computing/nextconfig/tree/main/sanliurfa.bel.tr). | Bu yol yalnızca pasif başvuru şablonu ve kurgusal standart veriyi sağlar. Bugün belediye kurulumu başlatmaz. Kurum yetkisi, seçili modüller, imaj listesi ve kabul testi gerekir. |

Özel profilleri kullanacak kişi, önce ilgili kuruma yetkili olmalı. Bir kurumun profilini okuyabilmek başka kurumun verisine erişim izni olarak değerlendirilmemeli. Bu kılavuz erişim hakkı vermez, canlı alan adları veya gizli bilgiler istemez.

### 3. Seçili profilin erişimini doğrulayın

**Varsayılan:** Yukarıdaki açık örneği tarayıcıdan açın. Bu adım GitHub hesabı veya GHCR anahtarı istemez ve kurulum yapmaz.

**Harran:** GitHub hesabınızla yukarıdaki özel kurum klasörünü açın. Terminalden, kodu klonlamadan Git erişimini de doğrulayabilirsiniz:

```sh
git ls-remote --exit-code https://github.com/human-centered-computing/nextconfig.git refs/heads/main
```

Bir commit kimliği ve `refs/heads/main` görülürse depo erişimi doğrulanmıştır. Hata alırsanız burada durun; şifrenizi komuta yazmayın. Bu kontrol hiçbir Docker imajı veya konteyner oluşturmaz. GHCR paket erişimi, gerekirse **Paket indirme tanısı** ile ayrı sınanır.

**Şanlıurfa:** Şablonu inceleyebilirsiniz; aktif kurulum olmadığı için buradan konteyner başlatmayın.

### 4. Kuruluma geçiş ve kabul ölçütü

### Varsayılan profil: doğrulanan yerel pilot

Linux/amd64 Docker motorunda ayrı bir projede NextLife, NextID ve PostgreSQL doğrulandı. Gerçek giriş, çıkış, tekrar giriş istemi ve yerel NextID hesabı sınandı; Harran ayarı, eski veri, dış istek ya da yerel derleme kullanılmadı. Bu pilotun üç hizmeti vardır; tüm NextLife modüllerini kurmaz. Profil dosyaları açıktır ancak NextID ve NextDesign imajları için yetkili GHCR oturumu gerekir.

Docker projesinin adı **HC NextLife** (`hc-nextlife`). Yeni ve boş bir çalışma klasöründe aşağıdaki adımı çalıştırın. `hc-nextlife` adı başka bir projeye aitse kurucu durur; mevcut kurulumu silmeyin veya yeniden adlandırmayın.

```sh
git clone --no-checkout https://github.com/human-centered-computing/nextlife.git hc-nextlife &&
  cd hc-nextlife &&
  git checkout --detach 5c53e9e462ddac4dd85368122b7e5f0c22994594 &&
  bash examples/default/pilot/install.sh
```

Başarılı olduğunda bu Docker motorunu çalıştıran cihazda `http://127.0.0.1:18780/home` adresini açın. Kurucu test hesabını ve parola dosyasının yerini Terminal'de belirtir; dosyayı paylaşmayın. Herhangi bir indirme veya giriş hatasında durun; eski projeyi silmeyin ya da yerel derlemeye dönmeyin.

1. Açık varsayılan örneği veya yetkili kurum klasörünü seçin; gerçek veritabanı yedeği içe aktarmayın.
2. Seçili sürüm için onaylanmış tüm modül imajlarını değişmez `sha256` özetiyle doğrulayın. Çekilemeyen imajla devam etmeyin. Bu test kaynak kod derlemez.
3. **HC NextLife** (`hc-nextlife`) için **yeni** veri birimleri kullanın. Açıkça adlandırılmış veya harici hacimleri, ağları, bağlı dizinleri, sabit konteyner adlarını ve portları da ayrı kontrol edin. Bunun için eski Docker konteynerlerini veya verileri silmek gerekmez.
4. Modülün bağımsız açılışını, yetkili giriş ve gerçek NextLife menüsünden işlevini, komşu bir modül durduğunda beklenen davranışı ve tekrar başlatıldığında yeni test verisinin korunmasını ayrı sınayın.

**Tam kurulum komutu henüz doğrulanmadı.** Bu sayfada şu an uygulanabilir adımlar Docker ön kontrolü, örnek yayımlanmış imajı çekme ve profil seçimidir. Tam sürümün hazır imajlarla kurulumu, seçili profil için ayrı ortamda doğrulandıktan sonra kuruluma ait tek komut burada yayımlanacak.

## Varsayılan kurulumda kendi alan adınızı kullanma

Yerel Docker pilotu yalnızca `127.0.0.1` adresini kullanır; DNS veya HTTPS kurulumu yapmaz. **Alan adıyla çalışan varsayılan pilot, örnek alan adlarında HTTPS giriş ve çıkış testini geçti.** Ortak profil seçicisinin Default yolu yerel HTTPS testinde doğrulandı; gerçek DNS üzerinden kurulum henüz sınanmadı. Bu profilde tek bir temel alan adı ayarlanır; boş bırakılırsa `muratdelen.com` kullanılacak. Örneğin:

| Temel alan adı | NextLife | NextID |
| --- | --- | --- |
| Varsayılan: `muratdelen.com` | `https://nextlife.muratdelen.com` | `https://nextid.muratdelen.com` |
| Özel: `ornek.example` | `https://nextlife.ornek.example` | `https://nextid.ornek.example` |

Kendi alan adınızda çalıştırmak için iki alt alan adının DNS kayıtlarını yetkili olduğunuz sunucuya yönlendirin ve HTTPS sertifikalarını hazırlayın. Alan adını seçmek, bu kayıtları oluşturmaz ve bir sunucuya dağıtım yapmaz. Kurulumun aynı alan adından NextID giriş adresini, NextLife'a dönüş adresini ve tarayıcı erişim izinlerini birlikte üretmesi gerekir. Bu yol doğrulanmadan mevcut bir alan adını veya çalışan kurulumu değiştirmeyin.

### Tek giriş komutu: örnek alan adıyla yerel test

Bu komutun **Default** seçimi Linux/amd64 Docker motorunda, test sertifikası ve örnek alan adlarıyla doğrulandı: NextLife açıldı, NextID girişi ve çıkışı çalıştı, çıkıştan sonra yeniden giriş istendi. TEST projesi yalnız bu cihaza açıktır. Canlı DNS'i, başka projeleri veya var olan veri birimlerini değiştirmez. Seçilen profil tam platform değil, NextLife + NextID + PostgreSQL çekirdeğidir.

443 numaralı yerel port boş olmalı. Docker erişimi, `python3`, `openssl` ve yukarıdaki GHCR erişimi hazır olduktan sonra yeni bir çalışma klasöründe aşağıdaki bloğu kopyalayın:

```sh
git clone --no-checkout https://github.com/human-centered-computing/nextlife.git test-nextlife-setup &&
  cd test-nextlife-setup &&
  git checkout --detach b7c95b448088df7af1e47896769c978a30b12f60 &&
  test_dir="$(mktemp -d)" &&
  (umask 077; openssl req -x509 -newkey rsa:2048 -nodes -days 1 \
    -keyout "$test_dir/key.pem" -out "$test_dir/cert.pem" \
    -subj /CN=nextlife.example.test \
    -addext subjectAltName=DNS:nextlife.example.test,DNS:nextid.example.test) &&
  bash scripts/setup.sh --test --state "$test_dir/state" \
    --ca-file "$test_dir/cert.pem" --cert "$test_dir/cert.pem" --key "$test_dir/key.pem"
```

Profil sorusunda **1** seçin ve alan adı için Enter'a basarak `example.test` bırakın. Kurucu imajları çeker ve iki HTTPS adresini yerelde doğrular. Bu örnek alan adları genel DNS'te kayıtlı değildir; normal tarayıcıda otomatik çözülmez. Test için sistemin DNS ya da sertifika deposunu değiştirmek gerekmez. Aynı kuruluma dönmek için oluşturulan özel test dizinini saklayın ve dosyalar içindeki parolaları paylaşmayın. Daha fazla ayrıntı: [sabit sürümün alan adı kılavuzu](https://github.com/human-centered-computing/nextlife/tree/b7c95b448088df7af1e47896769c978a30b12f60/examples/default/domain).

Gerçek alan adı kullanırken `--test` yerine normal profili seçin; DNS ve iki sunucu adını kapsayan geçerli TLS sertifikası önce hazır olmalı. Canlı bir alan adında kurulum bu yerel testin kapsamı dışındadır. Harran’ın tek komutla tam kurulumuna ilişkin durum aşağıdadır.

## Yetkili kurum profiliyle tek komut

**Bu yol tasarım aşamasındadır, mevcut bir kurulum komutu değildir.** Kurucu, kullanıcının seçtiği yetkili `NextConfig` profilinden kurum alan adını, hizmet adreslerini, etkin modül listesini ve bunların sabit imaj sürümlerini birlikte okuyacak. Alan adını yeniden sormayacak ve varsayılan profildeki `muratdelen.com` örneğini kurum ayarlarına uygulamayacak. Alan adı, profil yetkisi, yayımlanmış imaj erişimi veya DNS/HTTPS ön koşulları eksikse duracak; başka bir profille devam etmeyecek.

- **Harran:** Yetkili profil var. Hazır imajlarla tek komutluk kurulum henüz doğrulanmadı.
- **Şanlıurfa Belediyesi:** Profil bir şablon. Etkinleştirilmeden kurucu hiçbir servis başlatmamalı.

Tek komut, ön koşullar tamamlandıktan sonra geçerlidir. Kurucu DNS'i değiştirmez; kurum verisi ve erişim anahtarları herkese açık kurulum paketinde yer almaz.

## İsteğe bağlı: Paket indirme tanısı

Bu bölüm tam kurulum değildir ve sağlıklı indirme/çalıştırma testini daha önce yaptıysanız tekrar etmeniz gerekmez. NextDesign arayüz imajı, [GitHub Actions derleme ve yayın kaydı](https://github.com/human-centered-computing/nextdesign/actions/runs/48877326091) bulunan bir **indirme kontrolü örneğidir**. Aşağıdaki komutlar imajı indirir ve kaynak sürümü etiketini gösterir; servis çalıştırmaz.

```sh
IMAGE='ghcr.io/human-centered-computing/nextdesign-frontend@sha256:ac22ff5fe8319d4cfd50a3d6e13442ab0bde0876aec5bdda1d83dabd4fe16294'
docker pull "$IMAGE" &&
  docker image inspect "$IMAGE" --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}'
```

Beklenen kaynak sürümü: `6bb39618991989f13b772aa7386ba03bc075bb44`. Bu yalnızca örnek imajın yayımlandığını ve bilgisayarınıza çekilebildiğini sınar; NextLife'ın tek başına veya bütün olarak çalıştığını göstermez.

**`401 Unauthorized`, `denied` veya mimari hatası alırsanız burada durun.** Özel GHCR paketi için yetkili hesap gerekir; GitHub kod deposunu okuyabilmek paketi indirme hakkının kanıtı değil. Parola veya belirteci komuta, kılavuza ya da sohbete yapıştırmayın. Yetki sorununu çözmek için mevcut Docker verilerini silmeyin veya yerel derlemeye geçip onu yayın testi olarak saymayın.

## Ayrı test: eski kaynak derleme pilotu

Önceki [NextConfig #20](https://github.com/human-centered-computing/nextconfig/pull/20) kılavuzu kaynak erişimini ve kaynak koddan derlenen bir kurulumu sınar. Bu yol GHCR kabul testi değildir. Salt okunur ön kontrol, [sabit NextConfig sürümünde](https://github.com/human-centered-computing/nextconfig/blob/484ce6b7a1312a5e95a5a5ba0af39951a1918288/scripts/check-install-prerequisites.sh) bulunur; tek başına kurulum yapmaz. Eski `--fresh` denemesi mevcut konteyner veya veri birimleriyle kullanılmamalı, bu kontrolü aşmak için Docker verileri silinmemelidir.
