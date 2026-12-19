# 05 – Site Planı (Taslak) ve Açık Sorular

## Önerilen yapı

**Ana sayfa** → 3 giriş:
1. **Ticari Gemi Makine Dairesi** (3D kesit: katlar/platformlar)
2. **Motor Laboratuvarı** (tek motoru 3D açıp parçalara ayırma – "exploded view")
   - 2 zamanlı kroshed ana makine (MC / ME)
   - 4 zamanlı orta devir jeneratör
   - Turboşarj (ayrı model)
   - Yat motorları: 2T dıştan takma, 4T dıştan takma, içten takma dizel (atmosferik / turbo), sterndrive, saildrive, IPS
3. **Sistemler** (P&ID benzeri akış şemaları, animasyonlu akış: yakıt, yağ, soğutma, hava, buhar, sintine/OWS, balast, yangın)

**Her parçaya tıklayınca açılan kart**: Ad (TR + EN) · Ne işe yarar · Nerede · Malzeme · Nasıl çalışır · Bakım periyodu · Tipik arızalar · İlgili parçalar (tıklanabilir) · (ileride) Quiz sorusu.

**Ek modüller**: Çevrim animasyonları (2T vs 4T, P-V diyagramı), sözlük, arıza teşhis "ne olursa ne yap" rehberi, quiz/sınav modu, ilerleme takibi.

## Teknik yaklaşım (önerim)
- **Three.js (React Three Fiber)** ile tarayıcıda 3D. Parçaları **kodla üretilmiş basit geometrilerden** (silindir, kutu, dişli) oluşturmak → telif sorunu yok, her parça ayrı tıklanabilir, hafif. Görsel olarak "teknik şema/maket" görünümünde olur, fotogerçekçi değil.
- Alternatif: Hazır **GLB/GLTF modeller** (Sketchfab vb.) – daha gerçekçi ama lisans, parça ayrımı ve model bulma sorunu.
- İçerik bu klasördeki dosyalardan **JSON veri dosyalarına** dönüştürülür → site ve 3D model aynı veriyi kullanır.

## Sana sormak istediklerim
1. **3D gerçekçilik**: Kodla çizilmiş sade/şematik 3D modeller yeterli mi, yoksa gerçekçi hazır modeller mi istiyorsun (bulması ve lisanslaması zor)?
2. **Öncelik**: İlk hangi model? (Önerim: 2 zamanlı ana makine, sonra makine dairesi genel görünüm, sonra yat motorları)
3. **Dil**: Sadece Türkçe mi, Türkçe + İngilizce terimler yan yana mı? (Gemide İngilizce terimler kullanıldığı için ikisini birlikte öneriyorum.)
4. **Nerede çalışacak**: Sadece bilgisayarında mı, telefonda da açılsın mı, internete yayınlansın mı (arkadaşlarınla paylaşmak için)?
5. **Eğitim müfredatın**: Okulunun/kursunun (ör. STCW Makine Zabiti, Yat Kaptanı / Yat Makinesi belgesi) konu listesi varsa ona göre eksikleri tamamlarım.
6. **Quiz / sınav modu** istiyor musun?
