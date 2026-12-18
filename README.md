# Favela Rush 1.4

Tek başına veya aynı bilgisayarda iki kişi oyna. Üç pistte turlu yarış, drift ve serbest sürüş var. **Pist seç → Serra Livre** ile 4,03 km’lik bir yol yarışına çık. Zirveyi aş ve göl kıyısındaki finişe ulaş. İki kişilik modda ilk bitirenin süresi sabitlenir, diğer sürücü finişe kadar devam eder.

## Bu sürümde

- **Sürüş** · İstemsiz kaymayı toplamak için direksiyonu ortala. Gazı bırakmadan da toparlayabilirsin. Drift için viraja dönerken el frenini kullan. Çıkışta el frenini bırakıp direksiyonu düzelt.
- **Pistler** · Morro Alto genişledi. Costa Turbo’da hızlı düzlükleri koy virajları ve yokuşlar bağlıyor. Serra Azul’un virajları ve eğimleri korundu.
- **Rakipler** · Efsane’nin üstüne Zirve eklendi. Rakipler yaklaşan virajlara, komşu araçlara ve sürüş tarzlarına göre fren, sollama ve nitro kararları verir. Yakınındaki rakipleri ekrandaki küçük radardan takip edebilirsin.
- **Garaj** · Her oyuncu ayrı bir otomobil seçer. Rush GT dengeli, Sol RS en yüksek hıza erişir, Pulso R virajlarda tutunur. Selva XR çevik, Maré V8 kalkışta güçlü. Aero S hız ve tutuşu birleştirir ama hızlanması daha uzun sürer.
- **Görüntü** · Otomatik ayar, kare hızı düştüğünde çözünürlüğü azaltır. Özellikle bölünmüş ekranda takılma yaşarsan Ayarlar → Görüntü kalitesi → Performans seçeneğini dene.

## Kontroller

| Hareket | P1 | P2 | Xbox |
| --- | --- | --- | --- |
| Gaz ve fren | W / S | ↑ / ↓ | RT / LT |
| Direksiyon | A / D | ← / → | Sol analog |
| El freni | Boşluk | Sağ Shift | A |
| Nitro | Sol Shift | O | LB |
| Kamera | C | K | B |
| Arkaya bak | V | L | RB |
| Manuel vites − / + | Q / E | J / I | X / Y |
| Aracı düzelt | R | P | View |
| Duraklat | Esc | Esc | Menu |

İki kişilik modda tek kol varsayılan olarak P2’ye atanır. Kolu tanıtmak için bir düğmesine bas. Ana menüde **Garaj** ve **Pist seç** düğmelerini kullan. Ayarlar ve rekorlar her tarayıcıda ayrı tutulur.

## Bilgisayarda çalıştırma

Dosyaları aynı klasöre indir ve `index.html` dosyasını güncel bir tarayıcıda aç. Three.js ve yazı tipleri oyuna dahil. Kurulum gerekmiyor.

Geliştirme sırasında yerel sunucu kullanmak istersen klasörde `python -m http.server 8000 --bind 127.0.0.1` çalıştır ve [yerel oyunu aç](http://127.0.0.1:8000/). Dosyaları değiştirdikten sonra sayfayı yenile. Sunucuyu durdurmak için Ctrl+C kullan.

## Hangi dosyayı düzenlemeliyim?

| Dosya | İçerik |
| --- | --- |
| `index.html` ve `main.css` | Menü ve sayfanın görünümü |
| `app.js` | Oyun akışı, kontroller, kamera ve ayarlar |
| `garage.js` ve `garage.css` | Garaj, renkler ve parça seçimi |
| `cars.js` | Araç gövdeleri, jantlar ve spoiler modelleri |
| `track.js` | Pist şekli, yükseklik, yol genişliği |
| `city.js` ve `world.js` | Binalar, doğa, yol ve gökyüzü |
| `physics.js` | Araç özellikleri, sürüş fiziği, drift, nitro ve yarış sıralaması |
| `rivals.js` | Rakiplerin viraj, sollama, savunma ve nitro kararları |
| `hud.js` | Hız göstergesi, mini harita ve yarış bilgileri |
| `effects.js` ve `sound.js` | Görsel efektler ve sesler |

## Test ve çevrimdışı sürüm

- `node smoke.cjs` JavaScript sözdizimini, dosya bağlantılarını, dört rotanın yol verilerini, iki oyuncunun gaz ve nitro durumlarını, etap finişini ve altı aracın drift sonrası toparlanmasını kontrol eder. Görüntüyü ve oyun kolunu ayrıca tarayıcıda dene.
- `python build.py` oyunu tek dosyada toplar. Python 3 ile oluşturulan `dist/Favela Rush.html` dosyasını internet olmadan da açabilirsin.

## Dahil edilen bileşenler

- [Three.js](three.min.js) · [MIT lisansı](license-three.txt)
- [Barlow ve Barlow Condensed](fonts.css) · [Barlow lisansı](license-barlow.txt) ve [Barlow Condensed lisansı](license-barlow-condensed.txt)

Bu lisanslar ilgili bileşenlere aittir. Oyun kodu için ayrı bir açık kaynak lisansı belirtilmemiştir.
