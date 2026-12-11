# NextLife Setup / Kurulum

**Durum:** İlk kurulum pilotu; Windows'ta uçtan uca henüz doğrulanmadı. Aşağıdaki komutlar mevcut NextConfig kurulum betiğini [NextConfig #20](https://github.com/human-centered-computing/nextconfig/pull/20) inceleme dalındaki sabit bir sürümden çalıştırır. GitHub hesabınızın ilgili özel depolara okuma yetkisi olması gerekir. Depoları herkese açmak gerekmez.

## Windows: Docker Desktop + WSL 2

1. [WSL 2 / Ubuntu](https://learn.microsoft.com/windows/wsl/install) ve [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) kurulu olmalı. Docker Desktop'ta **Linux containers** modunu ve Ubuntu için [WSL Integration](https://docs.docker.com/desktop/features/wsl/use-wsl/) ayarını etkinleştirin.
2. PowerShell değil, **Ubuntu (WSL)** terminalini açın. Aşağıdaki komutları Linux ev dizininde çalıştırın; Windows diskine (`/mnt/c`) klonlamayın.
3. Linux kabuğunda Git, Python 3 ve OpenSSL hazır olmalı. GitHub HTTPS ve SSH kimlik doğrulaması bu kabukta çalışmalı; parola, anahtar veya belirteci komuta yazmayın.

## Mac ve Linux

- **Mac:** [Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/) çalışırken Terminal'i açın.
- **Linux:** [Docker Engine](https://docs.docker.com/engine/install/) ile Docker Compose ve Buildx eklentilerini kullanın. Terminalinizde Docker daemon erişimi, Git, Python 3 ve OpenSSL bulunmalı.
- Her iki sistemde de aşağıdaki ortak komutları kullanın. Bir kurumun çalışan Docker ortamında değil, yeni ve boş bir Docker ortamında test edin.

## GitHub'dan indir, kontrol et, kur

Önce indirin ve **salt okunur ön kontrolü** çalıştırın:

```bash
cd ~
git clone --branch feat/nextmonitor-install-pilot https://github.com/human-centered-computing/nextconfig.git nextlife-setup-pilot &&
  cd nextlife-setup-pilot &&
  git checkout --detach 484ce6b7a1312a5e95a5a5ba0af39951a1918288 &&
  bash scripts/check-install-prerequisites.sh --check-github
```

Ön kontrol başarılı olursa aynı klasörde kurulum komutu:

```bash
bash harran.edu.tr/run.sh --fresh
```

- `--fresh` mevcut konteyner veya veri hacmi görürse durur. **Bu uyarıyı aşmak için Docker verilerini silmeyin.** Boş bir Docker ortamı kullanın.
- NextDesign sabit kaynak sürümünden hazırlanır ve Harran pilot profiliyle çekirdek servisler başlatılır. Mevcut Harran NextOrg/NextID kayıtları veya veritabanı dökümleri aktarılmaz; ilk kurulum tanımları kullanılır, yeni yerel kimlik bilgileri oluşturulur.
- Kurulumdan sonra tarayıcı testi için yerel alan adlarının eşlenmesi ve test TLS sertifikasına güvenilmesi gerekir. Bunları sağlamak için sunucu DNS'ini veya tarayıcının güvenlik kontrollerini kapatmayın. Ayrıntılar: [Harran ilk çalıştırma](https://github.com/human-centered-computing/nextconfig/blob/484ce6b7a1312a5e95a5a5ba0af39951a1918288/harran.edu.tr/FIRST-RUN.tr.txt) ve [kurulum pilotu](https://github.com/human-centered-computing/nextconfig/blob/484ce6b7a1312a5e95a5a5ba0af39951a1918288/harran.edu.tr/NEXTMONITOR-PILOT.tr.md).

**Başarı ölçütü:** Çekirdek konteynerler sağlıklı, NextLife ilk giriş ekranı tarayıcıda açılıyor, yeni yerel yönetici giriş yapabiliyor ve aynı kurulumu tekrar açmak mevcut test kaydını sıfırlamıyor. Docker ön kontrolünün geçmesi tek başına başarı değildir.
