# NextLife · Varsayılan modül başlangıcı ve hazır olma

[English](WORKFLOW.md) · [Türkçe](WORKFLOW.tr.md) · [Modül sayfası](../README.tr.md)

Bu sayfa insan faydası ve geri bildirim diyagramlarını değiştirmez; kurulum akışını tamamlar. Mevcut taban kurulum kılavuzu NextID, NextLife, NextLog, NextRole, NextSupport, NextOrg ve NextVoice’u listeler. Bu, şu an çalışan modül listesi değildir.

![İş akışı adımları ve durma koşulu](../assets/workflow.tr.svg)

## Algoritma

1. **Seçilen modül sürümlerini çözümle.** Dağıtım bildirimini oku; incelenmiş kaynak veya imaj sürümlerini kaydet. Kurum ayarları ve sırlar özel yapılandırmada kalır.
2. **Kimliği başlat ve hazır olmayı denetle.** Ortak giriş için önce NextID’yi başlat. Bağımlı giriş açık sayılmadan önce ilk kurulum ve sağlık durumunu doğrula.
3. **Bağımsız servisleri başlat.** Belgelenmiş modül başlatma adımlarını ayrı uygula. Her birini kendi sağlık ve kurgusal işlev kontrolüyle doğrula; açık port yeterli değildir.
4. **Menüyü canlı durumdan ayır.** Yetkili durum kataloğunu kullan. Planlı, devre dışı, kurulu, sağlıklı ve erişilemiyor durumlarını birbirine eşitleme.
5. **Yalıtılmış durdurma ve yeniden başlatmayı sına.** İsteğe bağlı bir modülü durdur; ilgisiz adresleri kontrol et. Bağımlı işlev bağımlılık durumunu gösterir. Modülü başlat ve veri kalıcılığını denetle.

## Durma koşulları

İmaj, konteyner veya menü bağlantısı tek başına hazır olma kanıtı değildir. NextID yokken bağımlı kimlik doğrulama atlanmaz. Bağımsızlığı sınamak için kalıcı veri silinmez.

## Önerilen kabul kontrolleri

- Tam kaynak sürümünden belgelenmiş taban modül listesini doğrula.
- Kurgusal veride konteyner durumu yanında gerçek işlevi denetle.
- İsteğe bağlı bir test modülünü durdur, ilgisiz adresleri kontrol et ve yeniden başlatmada veriyi doğrula.

Bu dokümantasyon değişikliği yeni bir çalışma zamanı testi veya dağıtım kanıtı değildir.

## Kaynak ve kapsam

- İncelenen `main` commit’i: `83366da2b730fe514fc4a2fc539c78af2a923a91`.
- [Taban kurulum](DEPLOYMENT.md)
- [NextMonitor](https://github.com/human-centered-computing/nextmonitor)
