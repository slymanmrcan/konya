# Konya Ziyaret Rehberi

Backend gerektirmeyen statik site.
https://konya.is-app.com

## Dosyalar

- `index.html` — sayfa iskeleti
- `styles.css` — tasarım / responsive görünüm
- `app.js` — filtreleme, arama, modal, tema ve Google Maps linkleri
- `data.js` — tüm ziyaret noktalarının verisi
- `manifest.json`, `icon.svg`, `sw.js` — PWA ve çevrimdışı kullanım dosyaları

`data.js` bilinçli olarak JSON yerine JavaScript veri dosyasıdır. Böylece siteyi bilgisayarda `index.html` dosyasına çift tıklayarak da açabilirsin; `fetch('places.json')` kullanılsaydı `file://` üzerinde tarayıcı güvenlik kısıtları çıkabilirdi.

## Yayına alma

Herhangi bir static hosting yeterli: Cloudflare Pages, GitHub Pages, Netlify, Vercel veya düz Nginx.

Sunucuda bu yedi dosyayı aynı dizinde yayınlamak yeterlidir. Build komutu yoktur. Yeni sürümden sonra CDN önbelleğini temizle.

## Yeni yer eklemek

`data.js` içindeki `window.KONYA_PLACES` dizisine yeni bir obje ekle. En kritik alanlar:

- `name`
- `person`
- `route`: `merkez`, `mimari`, `meram`, `ek`, `cevre` veya `rivayet`
- `mapsQuery`
- `short`, `detail`, `note`
- `sourceLabel`, `sourceUrl`
- `locationStatus`: kesin adres doğrulandıysa `verified`, yalnızca isimle harita araması yapılacaksa `search`

Doğrulanmamış koordinat veya biyografik bilgi ekleme.
