# NextLife Setup / Kurulum

**Durum:** Temiz kurulum kabul kılavuzu. Docker'ın çalışması ilk adımdır. GitHub Container Registry (GHCR) imajını indirebilmek ayrı bir adımdır. Bu kılavuz, Harran profilinin hazır imajlarla tek komutta uçtan uca kurulduğunu henüz doğrulamaz.

## 1. Docker hazırsa: önce yerel ön kontrol

Mac'te Docker Desktop açıkken **Terminal**'i açın. Linux'ta standart terminali kullanın. Windows'ta Docker Desktop'ın Linux konteynerlerini çalıştırdığı WSL 2 / Ubuntu terminalini kullanın.

```sh
docker version --format '{{.Server.Os}}/{{.Server.Arch}}'
docker compose version
```

İlk komut Docker motorundan `linux/amd64` veya cihazınıza uygun `linux/arm64` benzeri yanıt vermeli. İkinci komut Compose sürümünü göstermeli. Bu adım konteyner açmaz, kod derlemez ve veri değiştirmez.

## 2. Kurum profilinizi seçin

Docker ön kontrolü geçince aşağıdaki **üç yoldan yalnızca birini** seçin. Kullanacağınız profil dışında başka kurum ayarını almayın. NextDesign tanı testini çalıştırmak veya tekrar etmek gerekmez. Bir profilin okunabilmesi, o profile ait hizmetlerin kurulduğunu veya imajları indirme izniniz olduğunu göstermez.

| Seçenek | Nereden alınır? | Şu an ne yapılabilir? |
| --- | --- | --- |
| **Kurum hesabım yok / Varsayılan** | [Herkese açık NextLife varsayılan örneği](https://github.com/human-centered-computing/nextlife/tree/main/examples/default). Özel NextConfig'teki profil adı `muratdelen.com`; alan adına bağlanmak gerekmez. | Profil, boş modül listesi ve standart veri dosyaları okunabilir ve kopyalanabilir. Özel depo veya kurum kimliği gerekmez. Hazır imajlarla tek komutluk tam kurulum henüz doğrulanmadı. |
| **Harran profiline yetkim var** | [NextConfig / harran.edu.tr](https://github.com/human-centered-computing/nextconfig/tree/main/harran.edu.tr). Önce GitHub hesabınızla bu klasörü açabildiğinizi kontrol edin; sonra seçili sürüm imajlarına çekme erişimini ayrı sınayın. | Kurum ayarları kurumun yetkili erişimi altında alınır. Hazır imajlardan kurulum için gerekli sürüm listesi, ayrı veri birimleriyle başlangıç ve giriş testi doğrulanmadan mevcut servisleri değiştirmeyin. |
| **Şanlıurfa Belediyesi profiline yetkim var** | [NextConfig / sanliurfa.bel.tr](https://github.com/human-centered-computing/nextconfig/tree/main/sanliurfa.bel.tr). | Bu yol yalnızca pasif başvuru şablonu ve kurgusal standart veriyi sağlar. Bugün belediye kurulumu başlatmaz. Kurum yetkisi, seçili modüller, imaj listesi ve kabul testi gerekir. |

Özel profilleri kullanacak kişi, önce ilgili kuruma yetkili olmalı. Bir kurumun profilini okuyabilmek başka kurumun verisine erişim izni olarak değerlendirilmemeli. Bu kılavuz erişim hakkı vermez, canlı alan adları veya gizli bilgiler istemez.

## 3. Seçili profilin erişimini doğrulayın

**Varsayılan:** Yukarıdaki açık örneği tarayıcıdan açın. Bu adım GitHub hesabı veya GHCR anahtarı istemez ve kurulum yapmaz.

**Harran:** GitHub hesabınızla yukarıdaki özel kurum klasörünü açın. Aynı Mac'in Terminal uygulamasında, kodu klonlamadan Git erişimini de doğrulayabilirsiniz:

```sh
git ls-remote --exit-code https://github.com/human-centered-computing/nextconfig.git refs/heads/main
```

Bir commit kimliği ve `refs/heads/main` görülürse depo erişimi doğrulanmıştır. Hata alırsanız burada durun; şifrenizi komuta yazmayın. Bu kontrol hiçbir Docker imajı veya konteyner oluşturmaz. GHCR paket erişimi, gerekirse **Paket indirme tanısı** ile ayrı sınanır.

**Şanlıurfa:** Şablonu inceleyebilirsiniz; aktif kurulum olmadığı için buradan konteyner başlatmayın.

## 4. Kuruluma geçiş ve kabul ölçütü

### Varsayılan profil: doğrulanan yerel pilot

Intel Mac üzerinde ayrı Docker projesinden NextLife, NextID ve PostgreSQL doğrulandı. Gerçek giriş, çıkış, tekrar giriş istemi ve yerel NextID hesabı sınandı; Harran ayarı, eski veri, dış istek ya da yerel derleme kullanılmadı. Bu pilotun üç hizmeti vardır; tüm NextLife modüllerini kurmaz. Profil dosyaları açıktır ancak NextID ve NextDesign imajları için yetkili GHCR oturumu gerekir.

Yeni ve boş bir çalışma klasöründe şu adımı çalıştırın. Docker'da `hc-nextlife-clean` adı zaten kullanılıyorsa o projeyi yeniden kullanmayın; [pilot notlarındaki ayrı proje seçeneğini](https://github.com/human-centered-computing/nextlife/tree/0c63d580b3e26bf0d9925e777d50b371ea884ca8/examples/default/pilot) kullanın.

```sh
git clone --no-checkout https://github.com/human-centered-computing/nextlife.git nextlife-default-pilot &&
  cd nextlife-default-pilot &&
  git checkout --detach 0c63d580b3e26bf0d9925e777d50b371ea884ca8 &&
  bash examples/default/pilot/install.sh
```

Başarılı olduğunda Mac'te `http://127.0.0.1:18780/home` adresini açın. Kurucu test hesabını ve parola dosyasının yerini Terminal'de belirtir; dosyayı paylaşmayın. Herhangi bir indirme veya giriş hatasında durun; eski projeyi silmeyin ya da yerel derlemeye dönmeyin.

1. Açık varsayılan örneği veya yetkili kurum klasörünü seçin; gerçek veritabanı yedeği içe aktarmayın.
2. Seçili sürüm için onaylanmış tüm modül imajlarını değişmez `sha256` özetiyle doğrulayın. Çekilemeyen imajla devam etmeyin. Bu test kaynak kod derlemez.
3. Temiz test ortamına `hc-nextlife-clean` gibi ayrı bir proje adı ve **yeni** veri birimleri verin. Açıkça adlandırılmış veya harici hacimleri, ağları, bağlı dizinleri, sabit konteyner adlarını ve portları da ayrı kontrol edin. Bunun için eski Docker konteynerlerini veya verileri silmek gerekmez.
4. Modülün bağımsız açılışını, yetkili giriş ve gerçek NextLife menüsünden işlevini, komşu bir modül durduğunda beklenen davranışı ve tekrar başlatıldığında yeni test verisinin korunmasını ayrı sınayın.

**Tam kurulum komutu henüz doğrulanmadı.** Bu sayfada şu an uygulanabilir adımlar Docker ön kontrolü, örnek yayımlanmış imajı çekme ve profil seçimidir. Tam sürümün hazır imajlarla kurulumu, seçili profil için ayrı ortamda doğrulandıktan sonra kuruluma ait tek komut burada yayımlanacak.

## Varsayılan kurulumda kendi alan adınızı kullanma

Mac'teki yerel pilot yalnızca `127.0.0.1` adresini kullanır; DNS veya HTTPS kurulumu yapmaz. **Alan adıyla çalışacak sürüm hazırlanıyor.** Bu sürümde tek bir temel alan adı ayarlanacak; boş bırakılırsa `muratdelen.com` kullanılacak. Örneğin:

| Temel alan adı | NextLife | NextID |
| --- | --- | --- |
| Varsayılan: `muratdelen.com` | `https://nextlife.muratdelen.com` | `https://nextid.muratdelen.com` |
| Özel: `ornek.example` | `https://nextlife.ornek.example` | `https://nextid.ornek.example` |

Kendi alan adınızda çalıştırmak için iki alt alan adının DNS kayıtlarını yetkili olduğunuz sunucuya yönlendirin ve HTTPS sertifikalarını hazırlayın. Alan adını seçmek, bu kayıtları oluşturmaz ve bir sunucuya dağıtım yapmaz. Kurulumun aynı alan adından NextID giriş adresini, NextLife'a dönüş adresini ve tarayıcı erişim izinlerini birlikte üretmesi gerekir. Bu yol doğrulanmadan mevcut bir alan adını veya çalışan kurulumu değiştirmeyin.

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
