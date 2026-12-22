# 02 – 4 Zamanlı Orta / Yüksek Devirli Motorlar ve Jeneratör Setleri

Örnek motorlar: **Wärtsilä 20/31/34DF/46F**, **Everllence (MAN) L21/31, L23/30H, L32/44**, **Yanmar 6EY18/6EY22**, **Daihatsu DK-20/DE-23**, **Hyundai HiMSEN H21/32, H25/33**, **Caterpillar MaK M20/M25/M32/M43**, **Bergen B33:45**, **Cummins QSK60**, **MTU 4000 / 8000**.

Gemideki kullanım:
- **Jeneratör (Diesel Generator – D/G, A/E)**: Her gemide 2–4 adet; 720–900 rpm (60 Hz) veya 750/1000 rpm (50 Hz) sabit devirde alternatörü çevirir.
- **Ana tahrik**: Feribot, römorkör, offshore, kruvaziyer (dizel-elektrik). Redüktör (gearbox) + CPP veya elektrik motoru üzerinden.
- **Acil jeneratör**: Küçük yüksek devirli (1500/1800 rpm) dizel, ana güverte üstünde ayrı odada; otomatik başlar (45 saniye içinde – SOLAS), kendi yakıt tankı, akü veya hidrolik/yay başlatma.

---

## 1. 4 zamanlı çevrim (2 zamanlı ile farkları)

| Özellik | 2 zamanlı kroshed | 4 zamanlı trunk |
|---|---|---|
| Güç zamanı | Her turda | Her 2 turda |
| Valfler | Sadece 1 egzoz valfi + süpürme portları | 2 emme + 2 egzoz valfi |
| Piston bağlantısı | Piston kolu + kroshed | Piston pimi (gudgeon pin) ile doğrudan biyel |
| Yağlama | Silindir yağı ayrı, sistem yağı ayrı | Tek yağ hem karter hem silindir (sıçratma) – yağ yüksek BN (TPEO, BN 30–55) |
| Devir | 60–130 rpm | 400–2000 rpm |
| Ters dönüş | Motor kendisi tersine döner | Redüktör / CPP / elektrik ile |
| Boyut / ağırlık | Çok büyük | Kompakt |
| Verim | En yüksek | Biraz daha düşük |

**Valf zamanlaması (valve timing)**: Valf bindirmesi (overlap) – egzoz kapanmadan emme açılır, yanma odası süpürülür. **Valf boşluğu (tappet clearance)** soğuk motorda ayarlanır.

---

## 2. Parçalar (yukarıdan aşağıya)

### 2.1 Silindir kapağı (Cylinder head)
- Dökme demir (küresel grafitli) veya çelik; her silindire ayrı.
- **2 emme + 2 egzoz valfi**, **valf yuvaları (seat rings)** – egzoz yuvaları su soğutmalı; **valf kılavuzları (guides)**, **valf yayları**, **valf döndürücü (rotocap)**, **kulbütör (rocker arm)** ve **köprü (valve yoke/bridge)**, **itici çubuk (push rod)**.
- **Enjektör** (merkezde), **indikatör musluğu**, **emniyet valfi**, **hava başlatma valfi** (havalı başlatma varsa).
- **Arıza**: Kapak çatlağı (valf arası köprüde), valf yanması, valf kırılması (en tehlikelisi – piston ve gömleğe düşer).

### 2.2 Piston
- **Kompozit piston**: Çelik tepe (crown) + nodüler dökme demir veya alüminyum etek. Yağ ile soğutma (piston içi galeri, biyel üzerinden yağ).
- **Segmanlar**: 2–3 kompresyon segmanı + 1 yağ sıyırıcı (oil scraper) segman.
- **Piston pimi (gudgeon pin)**: Yüzer tip (floating), segman kilitler (circlip) ile.

### 2.3 Gömlek (Liner)
- Islak gömlek (wet liner); üstte **anti-polishing ring** (fire ring). Soğutma ceketi suyu. O-ringler alt sızdırmazlık.

### 2.4 Biyel kolu (Connecting rod)
- **Marine head tipi**: Biyel alt ucu ile krank yatağı arasında ayrılabilir parça (compression shim) – piston çekmede krank yatağını açmadan piston çıkar.
- **Eğik (diyagonal) kesimli** veya **3 parçalı** biyel – silindirden çekilebilmesi için.
- Üst uçta **burç (small end bush)**, alt uçta **krank yatağı (big end bearing)**.

### 2.5 Krank mili ve yatakları
- Tek parça dövme; **karşı ağırlıklar**, **ön tarafta titreşim damperi (viskoz damper)**, arka tarafta **volan (flywheel)** – alternatör veya kaplin bağlantısı.
- **Asılı yataklar (underslung bearings)**: Ana yataklar motor bloğuna alttan cıvatalarla asılır (yan cıvatalı – side bolts). Karter alt tavası (oil sump) ayrı.

### 2.6 Motor bloğu (Engine block)
- Tek parça dökme (nodüler) demir; kam mili yuvaları, yağ galerisi, hava haznesi bloğun içinde (entegre). **Karter kapakları + emniyet valfleri**.

### 2.7 Kam mili ve dişli tahrik (Camshaft & Gear train)
- Krank milinden **dişli ile** (2:1 oranı – kam mili krankın yarı devrinde). Emme, egzoz ve yakıt pompası kamları.
- **Kam takipçi (cam follower / roller tappet)**.

### 2.8 Yakıt sistemi
- **Tekil (jerk) pompa** her silindir için (Bosch helis kontrollü) **veya common rail** (Wärtsilä, MAN CR, MTU).
- **Pompa – boru – enjektör (PLN)** veya **ünit enjektör (pompa + enjektör tek parça – Cat/Detroit eski)**.
- **Yakıt kremayeri (fuel rack)** – tüm pompaları regülatöre bağlayan çubuk; **acil stop** kremayeri sıfıra çeker.
- **Çift cidarlı yüksek basınç boruları** – SOLAS gereği, sızıntı alarmlı.

### 2.9 Regülatör (Governor)
- **Woodward UG / PGA (hidromekanik)**, **elektronik regülatör + aktüatör** (Woodward 723, Heinzmann). Jeneratörlerde **droop (düşüş)** veya **isochronous** mod → paralel çalışmada yük paylaşımı.

### 2.10 Turboşarj ve hava sistemi
- Genelde **radyal türbinli**, motor ön/arka ucunda. Accelleron TPS/A100-M, MAN TCR, Napier, MHI MET, KBB.
- **Intercooler (şarj hava soğutucu)** – 2 kademeli (HT + LT) olabilir.
- **Waste-gate / by-pass** ve iki kademeli turbo (two-stage – Wärtsilä 31, MAN L35/44DF) yüksek verimli motorlarda.

### 2.11 Motor üstü pompalar (engine-driven)
- **Yağ pompası** (dişli tipi), **HT ve LT soğutma suyu pompaları** (santrifüj, dişli tahrikli), bazen **yakıt besleme pompası**.
- **Ön yağlama pompası (prelubrication pump)** – elektrikli, motor dururken sürekli/aralıklı çalışır (stand-by jeneratörü hazır tutmak için).

### 2.12 Yağ sistemi (motor üstü)
- **Islak karter (wet sump)** veya ayrı **kuru karter (dry sump)** tank. **Yağ soğutucusu (plate tipi)**, **termostatik valf**, **otomatik geri yıkamalı filtre** + **santrifüj by-pass filtre**.

### 2.13 Başlatma sistemi
- **Hava motoru (air starter motor)** – pinyon volana kavrar (yaygın, 7–30 bar). Veya **direkt hava ile silindire** (büyük orta devirlilerde). Küçüklerde **elektrikli marş motoru (24 V)**.

### 2.14 Emniyet donanımları
- Aşırı hız trip (mekanik + elektronik), düşük yağ basıncı stop, yüksek HT suyu sıcaklığı stop, **oil mist detector** (≥ 2250 kW veya silindir çapı > 300 mm motorlarda SOLAS II-1/47: yağ buharı dedektörü **veya** yatak sıcaklık izleme ya da eşdeğer cihaz), **karter emniyet valfleri**, **egzoz yalıtımı**: 220 °C üstündeki ve yakıt sıçrayabilecek yüzeyler yalıtılmalı ✔ (SOLAS; IMCA, DNV).

---

## 3. Jeneratör seti (Genset) – Alternatör tarafı

- **Senkron alternatör (synchronous generator)**: Fırçasız (brushless) tip – **ana stator**, **ana rotor (alan sargısı)**, **uyarıcı (exciter) stator & rotor**, **döner diyot köprüsü (rotating rectifier)**, **AVR (Automatic Voltage Regulator)**.
- **Gerilimler**: 440 V / 60 Hz (yaygın), yüksek gerilim (HV) gemilerde 3,3 kV / 6,6 kV / 11 kV.
- **Yataklar**: Kaymalı veya rulmanlı; tek yataklı alternatörler volana doğrudan bağlı.
- **Soğutma**: Hava (IP23) veya hava-su soğutucu (IP44/55).
- **Isıtıcı (anti-condensation heater)** dururken açık.
- **Paralel bağlama (senkronizasyon)**: Gerilim, frekans, faz sırası ve faz açısı eşleşmeli → **senkroskop** veya senkron lambalar; otomatik **auto-synchronizer**. Sonra yük paylaşımı (kW: regülatör, kVAr: AVR).
- **Koruma**: **Ters güç (reverse power) rölesi**, aşırı akım, kısa devre, düşük/yüksek gerilim, düşük/yüksek frekans; **tercihli yük kesme (preferential trip)** – aşırı yükte önemsiz yükler düşürülür.
- **PMS (Power Management System)**: Yüke göre otomatik jeneratör start/stop, blackout sonrası otomatik toparlanma (≤ 45 s acil, ana jeneratör stand-by ~30 s).

---

## 4. Çift yakıtlı (DF) 4 zamanlı motorlar

- **Wärtsilä 34DF/50DF/31DF, MAN L51/60DF, L35/44DF**: Gaz modunda Otto çevrimi – gaz düşük basınçla emme portuna (**gaz giriş valfi – SOGAV**) verilir, **pilot yakıt** (common rail mikro-pilot) ile ateşleme. Dizel modunda normal dizel.
- **GVU (Gas Valve Unit)**: Gaz basınç regülasyonu, çift blok-ve-tahliye (double block & bleed) valfleri, filtre.
- **Vuruntu (knocking) sensörleri** ve silindir basınç sensörleri – hava/yakıt oranı (lambda) kontrolü.
- **Metan kaçağı (methane slip)**: 4 zamanlı DF motorlarda önemli konu.

---

## 5. Redüktör, kaplin ve CPP (4 zamanlı ana tahrikte)

- **Esnek kaplin (flexible coupling)** – Vulkan, Geislinger, Centa: burulma titreşimini sönümler.
- **Redüktör (reduction gearbox)**: Helisel dişliler; **PTO (Power Take-Off – şaft jeneratörü çıkışı)**, **PTI (Power Take-In – elektrik motoru ile takviye/hibrit)**, **çok diskli kavrama (multi-disc clutch – hidrolik)**. Reintjes, ZF, Renk, Lohmann, Twin Disc.
- **CPP – Değişken hatveli pervane (Controllable Pitch Propeller)**: Göbek (hub) içindeki **hidrolik servo piston** kanat açısını değiştirir; yağ **OD-box (oil distribution box)** ile şaft içinden gönderilir. **Hidrolik güç ünitesi (HPU)**. Avantaj: Motor sabit devirde döner, ileri/geri pitch ile.

---

## 6. Tipik bakım (jeneratör motoru)

| İş | Periyot (yakl.) |
|---|---|
| Valf boşluğu kontrolü | 1.000–2.000 saat |
| Enjektör testi | 1.500–3.000 saat |
| Turbo kompresör yıkama | Günlük–haftalık |
| Yağ filtre değişimi / yağ analizi | ΔP'ye göre / 500–1.000 saat |
| Silindir kapağı overhaul | 8.000–16.000 saat |
| Piston çekme, gömlek ölçümü | 12.000–24.000 saat |
| Ana yatak / biyel yatak kontrolü | 12.000–24.000 saat |
| Büyük revizyon (major overhaul) | 24.000–48.000 saat |
| Alternatör izolasyon (megger) ölçümü | 3 ay |
