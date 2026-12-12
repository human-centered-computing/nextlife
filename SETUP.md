# NextLife Setup / Kurulum

**Durum:** Temiz kurulum kabul kılavuzu. Docker'ın çalışması ilk adımdır. GitHub Container Registry (GHCR) imajını indirebilmek ayrı bir adımdır. Bu kılavuz, Harran profilinin hazır imajlarla tek komutta uçtan uca kurulduğunu henüz doğrulamaz.

## 1. Docker hazırsa: önce yerel ön kontrol

Mac'te Docker Desktop açıkken **Terminal**'i açın. Linux'ta standart terminali kullanın. Windows'ta Docker Desktop'ın Linux konteynerlerini çalıştırdığı WSL 2 / Ubuntu terminalini kullanın.

```sh
docker version --format '{{.Server.Os}}/{{.Server.Arch}}'
docker compose version
```

İlk komut Docker motorundan `linux/amd64` veya cihazınıza uygun `linux/arm64` benzeri yanıt vermeli. İkinci komut Compose sürümünü göstermeli. Bu adım konteyner açmaz, kod derlemez ve veri değiştirmez.

## 2. Yayınlanmış modül imajını GitHub'dan indirmeyi sınayın

NextDesign arayüz imajı, [GitHub Actions derleme ve yayın kaydı](https://github.com/human-centered-computing/nextdesign/actions/runs/48877326091) bulunan bir **indirme kontrolü örneğidir**. Aşağıdaki komutlar imajı indirir ve kaynak sürümü etiketini gösterir; servis çalıştırmaz.

```sh
IMAGE='ghcr.io/human-centered-computing/nextdesign-frontend@sha256:ac22ff5fe8319d4cfd50a3d6e13442ab0bde0876aec5bdda1d83dabd4fe16294'
docker pull "$IMAGE" &&
  docker image inspect "$IMAGE" --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}'
```

Beklenen kaynak sürümü: `6bb39618991989f13b772aa7386ba03bc075bb44`. Bu yalnızca örnek imajın yayımlandığını ve bilgisayarınıza çekilebildiğini sınar; NextLife'ın tek başına veya bütün olarak çalıştığını göstermez.

**`401 Unauthorized`, `denied` veya mimari hatası alırsanız burada durun.** Özel GHCR paketi için yetkili hesap gerekir; GitHub kod deposunu okuyabilmek paketi indirme hakkının kanıtı değil. Parola veya belirteci komuta, kılavuza ya da sohbete yapıştırmayın. Yetki sorununu çözmek için mevcut Docker verilerini silmeyin veya yerel derlemeye geçip onu yayın testi olarak saymayın.

## 3. NextLife modüllerini temiz ortamda kurma: kabul koşulları

Kurum hesabınız yoksa [herkese açık varsayılan profil](https://github.com/human-centered-computing/nextlife/tree/main/examples/default) ile başlayın. Bu dosyalar boş ve pasif yapılandırma örneğidir; özel NextConfig erişimi gerektirmez ve kurulum başlatmaz.

- Kurum kurulumu için yetkili **özel NextConfig / Harran profili** ve onun onaylı imaj listesi gerekir. Kurum ayarları, veritabanı yedekleri ve sırlar herkese açık depoya konmaz.
- Her seçili modülün yayımlanmış imajını sabit `sha256` özetiyle alın; çekilemeyen imajla kuruluma başlamayın. Kurulum testi kaynak kod derlemez.
- Test ortamı ayrı bir proje adıyla (örneğin `hc-nextlife-clean`) ve **yeni** veri birimleriyle çalışır. Proje adını değiştirmek tek başına yeterli değildir: açıkça adlandırılmış veya harici veri birimleri, ağlar, bağlı dosyalar, sabit konteyner adları ve portlar da çakışmamalı. Eski ortamın kayıt ve veri birimlerini silmeyin.
- Bir modülün bağımsız çalışması, yetkili giriş, gerçek NextLife menüsü ve başka modül kapalıyken beklenen davranış ayrı doğrulanır. Docker'ın sağlık durumu veya bir sayfanın açılması tek başına kabul sayılmaz.

**Tam kurulum komutu:** Bu pilot sayfada, yalnız yayımlanmış imajları kullanan Harran profilinin tek komutla kurulumu henüz doğrulanmadı. Yukarıdaki iki adım güvenli ön kontrol ve indirme testidir. Tam kurulum için kaynak derleme komutlarını bunların devamı gibi çalıştırmayın.

## Ayrı test: eski kaynak derleme pilotu

Önceki [NextConfig #20](https://github.com/human-centered-computing/nextconfig/pull/20) kılavuzu kaynak erişimini ve kaynak koddan derlenen bir kurulumu sınar. Bu yol GHCR kabul testi değildir. Salt okunur ön kontrol, [sabit NextConfig sürümünde](https://github.com/human-centered-computing/nextconfig/blob/484ce6b7a1312a5e95a5a5ba0af39951a1918288/scripts/check-install-prerequisites.sh) bulunur; tek başına kurulum yapmaz. Eski `--fresh` denemesi mevcut konteyner veya veri birimleriyle kullanılmamalı, bu kontrolü aşmak için Docker verileri silinmemelidir.
