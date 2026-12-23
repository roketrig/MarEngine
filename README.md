# MarEngine – Gemi Makine Dairesi 3D Eğitim Sitesi

Makine zabiti / makineci eğitimi için hazırlanmış, tarayıcıda çalışan 3D eğitim sitesi. Parçalara tıklayınca görevi, yeri, malzemesi, çalışma prensibi, bakımı ve tipik arızaları açılır.

## İçerik
- `site/` – 3D site (Three.js, kodla çizilmiş şematik modeller)
  - `index.html` – ana sayfa
  - `makine-dairesi.html` – makine dairesi genel yerleşimi (katlar, ~55 sistem/cihaz, kat filtresi, katları ayırma)
  - `jenerator.html` – 4 zamanlı dizel jeneratör seti (6 silindir sıralı + fırçasız alternatör, valf mekanizması, 720° çevrim göstergesi)
  - `yat.html` – yat ve tekne motorları: `dt-2t.html`, `dt-4t.html` (dıştan takma), `ic-dizel.html` (içten takma dizel, turbo/atmosferik), `sterndrive.html`, `saildrive.html`, `ips.html`, `jet.html` (su jeti / jet ski)
  - `lng.html` – LNG gemisi buhar türbinli makine dairesi (kazanlar, türbinler, kondenser, BOG gaz yakıt sistemi, GCU, kargo kompresörleri)
  - `sorular.html` – A–E şıklı soru bankası (konu seçimi, çalışma / sınav modu, yanlışları tekrar) – `js/data/qbank.js` + parça kartlarından otomatik sorular
  - `ana-makine.html` – 2 zamanlı kroshed ana makine (MAN B&W S60ME-C tipine benzer, 6 silindir, çalışan mekanizma, kesit, faz göstergesi)
  - Her sayfada **📝 Sınav** modu: 3D'de vurgulanan parçayı bul, tanımdan / arızadan parçayı bil ve kaynakla teyitli özel sorular (`js/data/quiz.js`)
  - Her sayfada **🧭 kontrol turu**: makine dairesinde vardiya turu, ana makinede çalıştırma öncesi hazırlık, jeneratörde jeneratör turu, yat sayfalarında kalkış öncesi kontrol (`js/data/tour-er.js`, `js/data/tours.js`)
  - `js/viewer.js` ortak görüntüleyici · `js/data/` parça bilgi verileri
- `arastirma/` – içerik kaynağı: araştırma notları ve kaynak listesi (`KAYNAKLAR.md`)

Bilgilerdeki işaretler: **✔** kaynakla teyit edildi · **~** tipik/yaklaşık değer, motora göre değişir. Kesin değerler her zaman geminin kendi kitaplarındadır (Instruction Manual, Project Guide, klas kuralları).

## Çalıştırma
ES modülleri kullanıldığı için dosyayı çift tıklayarak değil, küçük bir sunucuyla açın:

```
python -m http.server 8765 --directory site
```

Sonra tarayıcıda `http://localhost:8765`. Three.js (0.170.0) `site/vendor/three` içinde olduğu için internet bağlantısı gerekmez.

## Uyarı
Modeller eğitim amaçlı şematik çizimlerdir; gerçek motorların birebir kopyası değildir.
