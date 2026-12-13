# Favela Rush 1.3

**[Tarayıcıda oyna](https://brahmktk.github.io/favela-rush/)**

Rio sokaklarında, sahilde ve dağ yollarında altı araçla yarış. Tek başına oynayabilir veya ekranı bir arkadaşınla paylaşabilirsin. İki kişilik yarışlar aynı bilgisayarda oynanır.

## Kontroller

| Hareket | P1 | P2 | Xbox |
| --- | --- | --- | --- |
| Gaz ve fren | W / S | ↑ / ↓ | RT / LT |
| Direksiyon | A / D | ← / → | Sol analog |
| El freni | Boşluk | Sağ Shift | A |
| Nitro | Sol Shift | O | LB |
| Kamera | C | K | B |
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
| `physics.js` | Araç fiziği, drift, nitro ve rakiplerin kararları |
| `hud.js` | Hız göstergesi, mini harita ve yarış bilgileri |
| `effects.js` ve `sound.js` | Görsel efektler ve sesler |

## Test ve çevrimdışı sürüm

- `node smoke.cjs` JavaScript sözdizimini, dosya bağlantılarını, üç pistin yol verilerini ve iki oyuncunun gaz ve nitro durumlarını kontrol eder. Görüntüyü ve oyun kolunu ayrıca tarayıcıda dene.
- `python build.py` oyunu tek dosyada toplar. Python 3 ile oluşturulan `dist/Favela Rush.html` dosyasını internet olmadan da açabilirsin.

## Dahil edilen bileşenler

- [Three.js](three.min.js) · [MIT lisansı](license-three.txt)
- [Barlow ve Barlow Condensed](fonts.css) · [Barlow lisansı](license-barlow.txt) ve [Barlow Condensed lisansı](license-barlow-condensed.txt)

Bu lisanslar ilgili bileşenlere aittir. Oyun kodu için ayrı bir açık kaynak lisansı belirtilmemiştir.
