# MarEngine – Gemi Makine Dairesi 3D Eğitim Sitesi

Makine zabiti / makineci eğitimi için hazırlanmış, tarayıcıda çalışan 3D eğitim sitesi. Parçalara tıklayınca görevi, yeri, malzemesi, çalışma prensibi, bakımı ve tipik arızaları açılır.

## İçerik
- `site/` – 3D site (Three.js, kodla çizilmiş şematik modeller)
  - 2 zamanlı kroshed ana makine (MAN B&W S60ME-C tipine benzer, 6 silindir)
- `arastirma/` – içerik kaynağı: araştırma notları ve kaynak listesi (`KAYNAKLAR.md`)

Bilgilerdeki işaretler: **✔** kaynakla teyit edildi · **~** tipik/yaklaşık değer, motora göre değişir. Kesin değerler her zaman geminin kendi kitaplarındadır (Instruction Manual, Project Guide, klas kuralları).

## Çalıştırma
ES modülleri kullanıldığı için dosyayı çift tıklayarak değil, küçük bir sunucuyla açın:

```
python -m http.server 8765 --directory site
```

Sonra tarayıcıda `http://localhost:8765`. Three.js CDN'den yüklendiği için internet bağlantısı gerekir.

## Uyarı
Modeller eğitim amaçlı şematik çizimlerdir; gerçek motorların birebir kopyası değildir.
