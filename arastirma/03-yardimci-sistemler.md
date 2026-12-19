# 03 – Makine Dairesi Yardımcı Sistemleri

Her sistem sitede ayrı bir "katman" olarak açılıp kapatılabilir (borular renk kodlu: **kahverengi = yakıt, sarı = yağ, yeşil = deniz suyu, mavi = tatlı su, gümüş/beyaz = buhar, açık mavi = hava, siyah = sintine/atık**). (Renk kodları bayrak/tersaneye göre değişir; ISO 14726 standardı referans alınabilir.)

---

## 1. YAKIT SİSTEMİ (Fuel Oil System)

### 1.1 Depolama ve transfer
- **Dip tankları / bunker tankları** (çift dip veya kanat tankları), **ısıtma serpantinleri (steam coils)** – HFO'yu pompalanabilir (~40–50 °C) tutar.
- **Bunker istasyonu (bunker manifold)** – güvertede, sızıntı tavalı (drip tray), numune alma (MARPOL numunesi – **drip sampler**).
- **Yakıt transfer pompası** – dişli veya vidalı (screw) pompa.
- **Çökeltme tankı (settling tank)**: ~24 saat kapasite, ısıtmalı (~60–70 °C), suyun ve tortunun dibe çökmesi; **dip drenajı (sludge drain)**.
- **Servis (günlük) tankı (service tank)**: Separatörden temizlenmiş yakıt. SOLAS II-1/26.11: her yakıt tipi için **2 servis tankı** (veya eşdeğeri); her biri tahrik sistemi MCR + jeneratörlerin normal deniz yükünde **en az 8 saat** yetmeli ✔. Kural, yakıt kirlenmesi kazası sonrası getirildi; tek tank 'eşdeğer' sayılmaz ✔ (IACS UI SC123). **Taşma (overflow)** settling tankına geri.
- **Hızlı kapama valfleri (quick closing valves)** – tank çıkışlarında, makine dairesi dışından uzaktan (havalı/kablolu) kapatılır (yangında).
- **Taşma tankı (overflow tank)**, **sızıntı yakıt tankı (leakage/drain tank)**.

### 1.2 Yakıt arıtma (Separatör)
- **Separatör (purifier / clarifier)** – Alfa Laval (S-tipi, P-tipi, **ALCAP**), GEA Westfalia (**Unitrol**), Mitsubishi Selfjector.
  - **Parçalar**: **Bowl (kase)**, **disk yığını (disc stack)** – 100+ konik disk, **dağıtıcı (distributor)**, **gravity disc (yer çekimi diski – purifier'da su/yağ arayüzü için)**, **paring disc (sıyırma diski – çıkış pompası)**, **sliding bowl bottom (kayar taban)** – otomatik tortu atma (desludging), **operating water** sistemi, **dikey mil (vertical spindle)**, **sonsuz vida ve dişli (worm gear)** veya kayış, **fren**, **friksiyon kaplin**, elektrik motoru.
  - **Purifier**: Yağdan su VE katı ayırır (su çıkışı var, water seal gerekir).
  - **Clarifier**: Sadece katı ayırır (su çıkışı yok) – genelde purifier'dan sonra seri.
  - **ALCAP / Unitrol**: Gravity disc yok, su sensörü (WT – water transducer) ile otomatik su tahliyesi; çok yoğun yakıtlar için.
  - **Devir**: 6.000–10.000 rpm. **Isıtıcı**: Buhar veya elektrikli, HFO için ~98 °C.
  - **Arıza**: Su contasının kopması (seal break) → yağ su çıkışından kaçar; bowl açılması (kapatma suyu yetersiz); titreşim (dengesizlik, tortu birikmesi); aşırı tortu atma.
- **Cat-fine (katalitik ince parçacık – Al+Si)** ayrımı kritik: gömlek ve segmanları aşındırır. Motor girişinde üreticiler (MAN, Wärtsilä) **≤ 15 mg/kg (ppm) Al+Si** önerir, mümkün olduğunca düşük ✔; bunker teslimatında ISO 8217 limiti **60 mg/kg** ✔ → aradaki farkı separatörler kapatır.

### 1.3 Besleme (booster) modülü – Ana makine ve jeneratörler için
- **Besleme pompaları (supply pumps)** – ~4 bar, düşük basınç tarafı.
- **Otomatik filtre** (geri yıkamalı – Boll & Kirch, Kanagawa) + **manuel by-pass filtre**.
- **Akış ölçer (flowmeter)**.
- **Hava ayırma / karışım tankı (venting / mixing tank)** – dönüş yakıtını toplar, gazı tahliye eder.
- **Sirkülasyon (booster) pompaları** – ~8–10 bar, sürekli devir daim.
- **Son ısıtıcılar (final heaters)** – buhar veya termal yağ.
- **Viskozimetre (viscosity controller – VAF Viscotherm, Orbit)** – enjeksiyonda 10–15 cSt hedefi, ısıtıcı buhar valfini kontrol eder.
- **Yakıt soğutucu (MGO cooler / chiller)** – MGO'ya geçişte viskozite ≥ 2–3 cSt tutmak için.
- **Yakıt değiştirme (change-over)** – HFO ↔ MGO; ECA girişinde, yakıt pompası girişinde sıcaklık değişim hızı **en fazla 2 °C/dk** (ısıl genleşme ile pompa piston/barrel sıkışmasını önlemek için) ✔ (MAN change-over prosedürü). Her iki yönde de geçerli.

---

## 2. YAĞLAMA YAĞI SİSTEMİ (Lube Oil System)

- **Ana makine sistem yağı (system oil)**: SAE 30, BN 5–10. **Kuru karter** sistemi: Yağ bedplate'ten motor altındaki **yağ dip tankına (sump tank)** akar.
- **Ana yağ pompaları** (2 adet, elektrikli, vidalı/santrifüj), **yağ soğutucu** (plate/borulu, LT su), **termostatik 3 yollu valf**, **otomatik geri yıkamalı ince filtre (Boll & Kirch, ~25–40 µm)**, **manuel filtre**, motora giriş basıncı ~3–4 bar.
- **Kroshed yağ yükseltici pompa** (bazı MC motorlarda).
- **Yağ separatörü (LO purifier)**: Sump tankından sürekli çeker, ~90 °C'de arıtır (bypass sistem).
- **Silindir yağı sistemi**: **Depolama tankı** → **günlük ölçüm tankı (measuring tank)** → lubricator. Yeni gemilerde **iki farklı BN silindir yağı** (düşük kükürt için BN 40, yüksek için BN 100) veya **blend-on-board (yağ karıştırma sistemi)**.
- **Stern tüp yağ sistemi** – ayrı, **yer çekimi tankı (header tank)** ile; çevre dostu yağ (EAL – VGP gereği ABD'de).
- **Kirli yağ tankı (dirty oil / sludge tank)**, **yağ depolama tankları**.
- **Yağ analizi**: Viskozite, BN, su içeriği, insoluble, metal içeriği (Fe, Cu, Pb, Sn, Al, Si), flash point.

---

## 3. SOĞUTMA SİSTEMLERİ (Cooling Water)

### 3.1 Deniz suyu sistemi (Sea Water)
- **Deniz sandıkları (sea chests)**: Gemi tabanında ve yanında (**high / low sea chest** – sığ sularda yüksek, buzda/derin sularda alçak), ızgara (grating), **buhar/hava temizleme (blow-out) bağlantısı**, **MGPS (Marine Growth Prevention System – Cu/Al anotlu elektroliz)** veya **ICCP**.
- **Deniz suyu süzgeçleri (sea strainers)** – çift (duplex).
- **Deniz suyu pompaları** – santrifüj, dikey, 2–3 adet.
- **Merkezi soğutucu (central cooler)** – plaka tipi eşanjör (titanyum plakalar), LT tatlı suyu soğutur.
- **Denize çıkış (overboard discharge)** valfleri – su hattı üstü/altı.
- Eski/küçük gemilerde doğrudan deniz suyu ile soğutma.

### 3.2 Merkezi tatlı su soğutma sistemi (Central Cooling)
- **LT (Low Temperature) devresi** (~36 °C): Merkezi soğutucu ↔ süpürme hava soğutucu, yağ soğutucuları, jeneratör soğutucuları, kompresörler, klima kondenseri vb. **LT pompaları**, **3 yollu termostatik valf**.
- **HT (High Temperature) / Ceket suyu devresi (Jacket Cooling Water)** (~80–90 °C): Motor gömlek, kapak ve egzoz valflerini soğutur. **Ceket suyu pompaları**, **ön ısıtıcı (preheater – buhar veya elektrikli)**, **deaerating tank (hava ayırıcı)**, **genleşme tankı (expansion tank)** – motorun üstünde, **FWG'ye** ısı verir, **HT soğutucu** veya HT→LT karışım valfi.
- **Su arıtma**: Nitrit-borat bazlı korozyon önleyici (inhibitor) dozu, pH 8,3–10, klorür takibi.
- **Arızalar**: Yağda su (gömlek O-ring kaçağı veya soğutucu kaçağı), egzoz gazının suya karışması (kapak çatlağı – genleşme tankında kabarcık), kavitasyon.

---

## 4. BASINÇLI HAVA SİSTEMİ (Compressed Air)

- **Ana hava kompresörleri** (2 adet): 2 kademeli pistonlu (**Sperre, Hatlapa, Tanabe, J.P. Sauer**), 30 bar, su veya hava soğutmalı. **Parçalar**: LP ve HP silindir, **emme ve basma valfleri (plaka valfler)**, **ara soğutucu (intercooler)**, **son soğutucu (aftercooler)**, **su/yağ ayırıcı ve otomatik drenaj**, **emniyet valfleri** (her kademede), **yük boşaltma (unloader)** start için, **füzibl tıpa (fusible plug)** – son soğutucu çıkışında.
- **Ana hava tüpleri (main air receivers)** (2 adet): Doldurmadan, soğuk ve hazır motor için **12 ardışık start** (ters dönebilen – reversible) veya **6 start** (ters dönmeyen / CPP'li) ✔ (IACS UR M61 ve klas kuralları). Çok motorlu tesislerde ayrı hesap (motor başına 3, toplam ≥ 12) ✔. Basınç tipik **30 bar** ~ (MAN standardı; bazı motorlarda 25–40 bar). **Emniyet valfi**, **füzibl tıpa**, **drenaj**, **manhole**.
- **Acil hava kompresörü** – dizel veya el ile çalışan; ölü gemi (dead ship) başlatma için. **Acil hava tüpü**.
- **Kontrol havası (control air)** – ~7 bar ~; **hava kurutucu (air dryer – refrigerant tipi)**, filtre, basınç düşürücü.
- **Servis havası (working air)** – 7 bar; aletler, temizlik, güverte.
- **Arıza**: Başlatma havası hattı patlaması, kompresör valf kırılması, karbon birikimi (yüksek basma sıcaklığı – yangın riski).

---

## 5. BUHAR SİSTEMİ VE KAZANLAR (Steam / Boilers)

- **Yardımcı kazan (auxiliary boiler)**: **Alevli borulu (fire tube / smoke tube)** veya **su borulu (water tube)** veya **composite (birleşik)**. Alfa Laval Aalborg (OS, OM, OL, MISSION), Saacke, Miura. Çalışma basıncı 7–10 bar (doymuş buhar).
  - **Parçalar**: Ocak (furnace), **brülör (burner)** – basınç atomizörlü veya döner kaplı (rotary cup); **fan (forced draft fan)**, **ateşleme elektrotları / pilot brülör**, **alev dedektörü (UV / fotosel)**, **su seviye göstergeleri (gauge glasses – 2 adet)**, **seviye kontrol (Mobrey, elektrot)**, **emniyet valfleri (2 adet)**, **ana buhar stop valfi**, **dip blöf (blow-down) ve yüzey blöf (scum) valfleri**, **besleme suyu kontrol valfi**, **su çekme (sampling)**, **duman bacası**.
- **Egzoz gazı ekonomizörü / kazanı (EGE / exhaust gas boiler)**: Ana makine egzozundan buhar üretir (seyirde). **Kanatlı borular**, **is üfleyici (soot blower – buhar/hava)**, **su yıkama**. **Ekonomizör yangını (soot fire)** – en tehlikeli olay: is yangını → hidrojen yangını (> 1000 °C su ayrışır).
- **Besleme suyu sistemi**: **Sıcak kuyu / kaskad tankı (hot well / cascade tank)** – yağ gözlem bölmesi ve filtre; **besleme pompaları (feed pumps)**, **kimyasal dozaj (fosfat, oksijen tutucu, alkalinite)**, **sirkülasyon pompaları** (EGE için).
- **Buhar kullanıcıları**: Yakıt ısıtma (tank, separatör, son ısıtıcı), tank serpantinleri, akomodasyon ısıtma, kargo pompası türbinleri (tankerlerde – **turbo jeneratör / kargo pompası türbini**), **buhar tuzakları (steam traps)**, **dönüş (kondens) hattı**, **atmosferik kondenser / dump kondenser**.
- **Termal yağ sistemi (thermal oil)** – bazı gemilerde buhar yerine ısıl yağ kazanı.
- **Su testi**: Klorür, pH, alkalinite (P & M), fosfat, hidrazin/DEHA, TDS/iletkenlik.
- **Arızalar**: Düşük su seviyesi (kuru yanma – borular deforme), alev kopması (flame failure), brülör geri tepmesi (blow back), boru kaçağı, tufal (scale).

---

## 6. TATLI SU ÜRETİCİ (FWG – Fresh Water Generator)

- **Vakumlu evaporatör (Alfa Laval JWP, Sasakura, Atlas)**: Ceket suyunun ısısıyla deniz suyu ~40–60 °C'de vakum altında kaynatılır (vakum ~%90–93).
  - **Parçalar**: **Evaporatör (plakalı)**, **ayırıcı (separator / demister)**, **kondenser (plakalı – deniz suyu ile)**, **ejektör (brine/air ejector)** – deniz suyu ile vakum ve tuzlu su (brine) tahliyesi, **ejektör pompası**, **damıtık su pompası (distillate pump)**, **tuzluluk ölçer (salinometer)** – > 10 ppm'de suyu geri basar (3 yollu solenoid valf), **besleme suyu kimyasal dozajı (anti-scale)**, **vakum kırıcı valf**.
  - **Kapasite**: ~20–60 t/gün. Kirli kıyı/liman suyunu içme suyuna çevirmemek için kıyıdan uzakta, açık denizde çalıştırılır. Mesafe şirket prosedürü / bayrak kuralına göre değişir (sıkça 20 deniz mili önerilir) ~ – bu konuda bağlayıcı tek bir IMO rakamı bulamadım.
- **Ters ozmoz (RO – Reverse Osmosis)**: Yüksek basınç pompası (~55–70 bar), membranlar, ön filtreler. Yolcu gemilerinde ve yatlarda yaygın (watermaker).
- **İçme suyu sonrası işlem**: **Mineralizatör (rehardening filter)**, **UV sterilizatör**, **klorlama**, **hidrofor (hydrophore) tankı** ve pompaları – basınçlı su dağıtımı, **kalorifer/sıcak su tankı (calorifier)**.

---

## 7. SİNTİNE, BALAST VE YANGIN SİSTEMLERİ

### 7.1 Sintine (Bilge)
- **Sintine kuyuları (bilge wells)**, **sintine emiş ızgaraları (mud boxes / strum box)**, **seviye alarmları (UMS için zorunlu)**, **sintine pompası (pistonlu/santrifüj/vidalı)**, **sintine tutma tankı (bilge holding tank)**, **acil sintine emişi (emergency bilge suction)** – ana deniz suyu pompasından direkt.
- **OWS – Yağlı su separatörü (Oily Water Separator)**: Alfa Laval PureBilge, RWO, DVZ, Coffin World Water.
  - **1. kademe**: Gravite/koalesans (coalescer) tankı – yağ yukarıda toplanır, yağ çıkış valfi otomatik.
  - **2. kademe**: Koalesans filtre veya membran / emülsiyon kırıcı.
  - **15 ppm alarm / Oil Content Meter (OCM)** – > 15 ppm'de **3 yollu valf** suyu geri sintine tankına döndürür; **mühürlü (sealed)**, kayıt (data logger) tutar (MEPC.107(49)) ✔. **15 ppm sınırı MARPOL Ek I** ✔.
  - **Pompa**: Pozitif deplasmanlı (mono/eksantrik vidalı – emülsiyonu artırmamak için).
  - **Kayıt**: **Yağ Kayıt Defteri (Oil Record Book – Part I)**. Sahte kayıt ve **"magic pipe"** (OWS'yi baypas etme) çok ağır cezalı suçtur.
- **Sludge (çamur) tankı**, **sludge pompası**, **incinerator (yakma fırını)** ve **sahile verme (shore connection – standart flanş)**.

### 7.2 Balast (Ballast)
- **Balast pompaları** (büyük santrifüj, 2 adet), **eductor (ejektör) – son sıyırma (stripping)**, **uzaktan kumandalı valfler (hidrolik/pnömatik) – valve remote control system**, **tank seviye ölçüm (radar/basınç)**.
- **BWTS – Balast Suyu Arıtma Sistemi (Ballast Water Treatment System)** – BWM Sözleşmesi D-2 standardı: gemilere aşamalı uygulandı, son tarih **8 Eylül 2024** ✔ (IMO). (Bazı ülkelerin ulusal kurallarında eski gemiler için farklı tarihler var – ör. Kanada.)
  - **Filtrasyon** (otomatik geri yıkamalı, 40–50 µm) + **UV ışınlama** (Alfa Laval PureBallast, Optimarin) veya **elektroklorlama** (Techcross, Ecochlor – sonrası nötrleştirme), **ozon**, **kimyasal dozaj**.
  - **Ballast Water Record Book**.

### 7.3 Yangın ve güvenlik sistemleri
- **Ana yangın pompaları** (2 adet, makine dairesinde), **acil yangın pompası** (makine dairesi dışında, kendi deniz sandığı ve güç kaynağı – dizel veya acil pano), **yangın ana hattı (fire main)**, **uluslararası sahil bağlantısı (international shore connection)**.
- **Sabit CO₂ sistemi** – CO₂ odası (silindirler veya düşük basınç tankı), **ön alarm (pre-discharge alarm)** – boşaltmadan önce tahliyeye yetecek süre, **en az 20 saniye**; dolap kapağı açılınca otomatik başlar ✔ (IACS UI SC132), **iki ayrı kumanda** ile serbest bırakma (biri dağıtım valfi, biri tüpler) ✔, makine dairesinin kapatılması (havalandırma damperleri, hızlı kapama, yakıt pompaları stop).
- **Lokal su sisi sistemi (Local Application – Hi-Fog / Danfoss Semco)**: Jeneratörler, kazan önü, separatörler, incinerator üzerinde.
- **Köpük sistemi** (tankerlerde güverte; bazı makine dairelerinde yüksek genleşmeli köpük).
- **Yangın dedektörleri**: Duman, ısı, alev (UV/IR) dedektörleri, **yangın alarm paneli**.
- **Taşınabilir söndürücüler**: CO₂, kuru kimyevi toz (DCP), köpük; makine dairesinde **135 L köpüklü tekerlekli söndürücü**.
- **Havalandırma fanları + yangın damperleri**, **acil durdurmalar (emergency stops)** – fanlar, yakıt pompaları, separatörler.
- **EEBD (acil kaçış solunum cihazı)**, **acil kaçış tüneli/trunk**.

---

## 8. YAKMA, ATIK VE ÇEVRE SİSTEMLERİ

- **Incinerator (atık yakma fırını)**: Sludge + katı atık yakar; Team Tec, Atlas. Brülör, sludge karışım tankı (servis tankı, homojenizatör), ESD. MARPOL Ek VI onaylı.
- **Arıtma tesisi (Sewage Treatment Plant – STP)**: **Biyolojik (aerobik)** – havalandırma bölmesi (blower), çöktürme bölmesi, **dezenfeksiyon (klor/UV)**; Hamworthy, Evac, Jets. MARPOL Ek IV. **Vakumlu tuvalet sistemi** (Jets vacuum), **gri su tankı**, **holding tank**.
- **Çöp yönetimi**: Kompaktör, öğütücü (comminuter), Garbage Record Book (MARPOL Ek V).

### 8.1 Emisyon azaltma sistemleri
- **Scrubber (EGCS – egzoz gazı temizleme)**: SOx giderme.
  - **Açık devre (open loop)**: Deniz suyu ile yıkama, denize geri. Bazı limanlarda yasak.
  - **Kapalı devre (closed loop)**: Tatlı su + NaOH (kostik soda), **yıkama suyu arıtma ünitesi (WWTU)**, artık tutma tankı.
  - **Hibrit**.
  - Parçalar: Scrubber kulesi (baca içinde), **jet/nozul sprey seviyeleri**, **demister**, deniz suyu pompaları (büyük), **egzoz baypas damperleri**, **CEMS (sürekli emisyon izleme – SO₂/CO₂ oranı)**, pH/PAH/türbidite sensörleri (deşarj suyu).
- **SCR (Selective Catalytic Reduction)**: NOx Tier III. **Üre (urea, %40) tankı ve dozaj ünitesi**, **mikser**, **katalizör blokları (V₂O₅-TiO₂)**, **is üfleyici**; 2 zamanlıda yüksek basınç (turbo öncesi – HP SCR) veya düşük basınç (LP SCR). **Amonyak kaçağı (slip)** kontrolü.
- **EGR (Exhaust Gas Recirculation)** – MAN 2 zamanlıda: egzozun bir kısmı **EGR scrubber**'da yıkanıp **EGR blower** ile süpürme havasına geri verilir. **WTS (water treatment system)**.
- **DPF / oksidasyon katalizörü** (küçük motorlar).
- **Karbon yakalama (OCCS – onboard carbon capture)** – yeni pilot projeler (2024+).
- **WHR (Waste Heat Recovery)**: Egzoz kazanı + **buhar türbini jeneratörü (STG)** + **güç türbini (PTG)**; büyük konteyner gemilerinde.
- **ALS (Air Lubrication System)**: Gemi altına hava kabarcığı (Silverstream) – sürtünme azaltma, makine dairesinde **blower (kompresör)**.

---

## 9. TAHRİK HATTI (Shafting & Propulsion)

- **Ara şaft (intermediate shaft)** ve **ara şaft yatakları (plummer blocks)** – kendinden yağlı, sıcaklık sensörlü.
- **Şaft topraklama (shaft earthing device)** – gümüş-grafit fırça ile şafttaki statik/galvanik akımı gövdeye vererek yatak korozyonunu önler.
- **Şaft güç ölçer (torsionmeter / shaft power meter)** – EEXI/ShaPoLi için.
- **Kıç tüp (stern tube)**: **Kıç tüp yatakları** (beyaz metal, yağ yağlamalı; eski veya bazı yeni gemilerde su yağlamalı – Thordon kompozit).
  - **Kıç tüp sızdırmazlık (seals)**: **Kıç (aft) conta** – deniz suyunu dışarıda tutar; **baş (fwd) conta** – yağın makine dairesine sızmasını önler. **Simplex, Kemel, Wärtsilä Airguard** (havalı conta – çevreye yağ kaçmasını önler). Lip seal (dudak conta) halkaları, **kromlu liner**.
  - **Kıç tüp yağ tankı (header tank)** – su hattı üzerinde, deniz basıncından yüksek basınç sağlar.
  - **Weardown (aşınma) ölçümü** – kuru havuzda poker gauge ile.
- **Pervane (propeller)**: FPP – Ni-Al-bronz (NAB) monoblok; **keyless (hidrolik pull-up, Pilgrim nut)** montaj; **pervane ucu kapağı (cone/boss cap)**; **PBCF** gibi enerji tasarruf cihazları; **Mewis duct**, **dümen bulb**.
- **Şaft jeneratörü (shaft generator)** – PTO, frekans dönüştürücülü (FC) veya redüktörlü.
- **Bow thruster (baş itici)** – elektrik motorlu tünel pervane (CPP veya FPP), **stern thruster**.
- **Azimut / Azipod / Z-drive**: 360° döner tahrik (ABB Azipod, Kongsberg, Schottel, ZF); römorkör, kruvaziyer, offshore. **Voith Schneider** (dikey kanatlı) pervane.

---

## 10. DÜMEN MAKİNESİ (Steering Gear)

- **Tipler**: **Rotary vane (döner kanatlı)** – kompakt; **Ram tipi (2 veya 4 hidrolik silindir – Rapson slide veya tiller ile)**.
- **Parçalar**: **Hidrolik güç üniteleri (2 adet – elektrik motoru + değişken deplasmanlı pompa: Hele-Shaw / swash plate / eksenel pistonlu)**, **yağ tankı + yedek tank**, **tiller (yeke)**, **rudder stock (dümen rodu)**, **rudder carrier bearing**, **emniyet/by-pass valfleri**, **izolasyon valfleri** (tanker > 10.000 GT: tek arıza tolere – otomatik izolasyon), **telemotor / elektrikli kontrol (follow-up / non-follow-up)**, **dümen açı göstergesi (rudder angle indicator)**, **mekanik stoplar** (±35° + ~1,5°).
- **SOLAS II-1/29 gereği**: Ana dümen, en derin draft ve en yüksek ileri hızda dümeni 35° bir taraftan 35° diğer tarafa alabilmeli; 35° bir taraftan 30° diğer tarafa **≤ 28 saniye** ✔. Yardımcı dümen: 15°'den 15°'ye ≤ 60 saniye (yarı hız veya 7 knot) ✔. **Acil dümen (local control)** dümen dairesinde, köprü ile iletişim (telefon), **acil dümen tatbikatı – en az 3 ayda bir** ✔ (SOLAS V/26), kayda geçirilir.
- **Dümen tipleri**: Yarı-askılı (semi-spade / mariner), askılı (spade), Becker flap, Schilling.

---

## 11. ELEKTRİK SİSTEMİ

- **Ana pano (MSB – Main Switchboard)**: Jeneratör panelleri (**ACB – Air Circuit Breaker**), **senkronizasyon paneli**, **barra (busbar) – bus-tie breaker** ile ikiye ayrılabilir, besleme (feeder) panelleri (**MCCB**), **440 V motor kontrol merkezi (MCC/group starter panel)**, **220 V aydınlatma transformatörleri**, **izolasyon (topraklama) izleme – earth fault monitor** (gemi sistemleri genelde **izole nötr – IT sistemi**).
- **Acil pano (ESB)**: Acil jeneratörden beslenir; acil aydınlatma, yangın pompası, dümen, haberleşme, navigasyon. **Akü bankası (24 V DC) – UPS**, geçici acil güç (≥ 30 dk).
- **Sahil bağlantısı (shore connection)** – ve yeni: **OPS / cold ironing (yüksek gerilim sahil gücü)**.
- **Elektrik motorları**: Asenkron (sincap kafes) motorlar; **yol vericiler**: direkt (DOL), yıldız-üçgen, soft starter, **VFD (frekans konvertörü)**.
- **Akü odası**, **navigasyon ışık paneli**.
- **Hibrit / batarya sistemleri** – Li-ion ESS (feribot, offshore, yat).

---

## 12. OTOMASYON VE KONTROL (ECR)

- **AMS – Alarm Monitoring System** (Kongsberg K-Chief, Wärtsilä NACOS, Mitsui, Valmarine, Praxis): Tüm sensörler, alarmlar, trend.
- **Engineer's call system / dead man alarm (makineci emniyet alarmı)** – UMS'de vardiyalı makineci.
- **UMS (Unattended Machinery Space)** – gece insansız; alarm kabinlere gider.
- **Bridge control (ACS – Automatic Control System)**, **telgraf (engine telegraph)**, **kayıt (bell logger)**.
- **PMS**, **valf uzaktan kontrol**, **tank sondaj (tank sounding) – radar/hidrostatik**, **CCTV**.
- **PLC'ler**, **sensörler**: PT100 (sıcaklık), termokupl (egzoz), basınç transmitterleri (4–20 mA), seviye şamandıraları, akış ölçerler.
- **Kontrol devreleri – PID kontrol**: Viskozite, ceket suyu sıcaklığı, yağ sıcaklığı, kazan basıncı.

---

## 13. DİĞER YARDIMCI MAKİNELER

- **Pompalar (genel)**: Santrifüj (su), dişli/vidalı (yağ, yakıt), pistonlu (sintine, eski), mono/eksantrik vidalı (OWS, sludge), ejektör (balast sıyırma, FWG). **Parçalar**: Çark (impeller), salyangoz, **aşınma halkası (wear ring)**, **mekanik salmastra (mechanical seal)** veya **salmastra (gland packing)**, rulmanlar, kaplin.
- **Isı eşanjörleri**: Plaka tipi (plate – conta + titanyum/paslanmaz plakalar), gövde-borulu (shell & tube), kanatlı borulu.
- **Filtreler / süzgeçler**: Duplex, otomatik geri yıkamalı, manyetik.
- **Valfler**: Globe (stop-check / SDNR – screw-down non-return), gate (sürgülü), butterfly (kelebek), ball (küresel), relief (emniyet), quick closing, 3-yollu termostatik, solenoid, kontrol valfi (pnömatik aktüatörlü).
- **Soğutma (refrigeration) – kumanya (provision) soğutma**: Buhar sıkıştırmalı çevrim – **kompresör (pistonlu / vidalı)**, **kondenser (deniz suyu)**, **receiver**, **kurutucu (filter-drier)**, **gözetleme camı (sight glass)**, **genleşme valfi (TXV)**, **evaporatör (soğuk oda)**, **solenoid valfler**, **LP/HP pressostatlar**, **yağ basınç anahtarı**. Gazlar: R404A, R407C, R134a, R448A/R449A (yeni), NH₃/CO₂ (balıkçı/reefer). Soğuk odalar: et, balık (−18 °C), sebze (+4 °C), süt ürünleri.
- **Klima (HVAC)**: AHU (hava işleme ünitesi), chiller, soğutucu/ısıtıcı batarya, nemlendirici, fanlar.
- **Reefer konteyner gücü** – konteyner gemilerinde büyük elektrik yükü.
- **Makine atölyesi**: **Torna tezgahı (lathe)**, **matkap (drill press)**, **taşlama tezgahı**, **kaynak makinesi (elektrik ark + oksi-asetilen)**, **valf taşlama makinesi**, **enjektör test cihazı**, **hidrolik germe aletleri**, **tork anahtarları**, **ölçü aletleri** (mikrometre, kumpas, dial gauge, feeler gauge, iç çap ölçer – bore gauge).
- **Kreyn (overhead crane)** – makine dairesi tavanında, piston/kapak çekme için. **Zincirli vinçler (chain blocks)**, **göz cıvataları (lifting eyes)**.
- **Güverte makineleri** (genelde güverte bölümü ama makinecilerin bakımında): **Irgat (windlass)**, **halat vinçleri (mooring winch)**, **kargo vinçleri (cranes)**, **filika (lifeboat) motoru ve vinci (davit)**, **ambar kapakları hidroliği**, **kurtarma botu (rescue boat) motoru** – dıştan takma.
- **Tanker özel**: **Kargo pompaları** (buhar türbinli santrifüj veya **Framo deepwell hidrolik pompaları**), **stripping pompası**, **IGS – inert gaz sistemi** (baca gazı + scrubber + blower + deck water seal, veya **inert gaz jeneratörü**), **COW – ham petrol yıkama**, **VOC dönüş sistemi**, **tank ısıtma**.
- **LNG özel**: **Kargo kompresörleri (HD/LD)**, **BOG reliquefaction**, **GCU (Gas Combustion Unit)**, **vaporizer/forcing vaporizer**, **N₂ jeneratörü**.
