# 01 – Düşük Devirli 2 Zamanlı Kroshed Ana Makine

Örnek referans motorlar: **MAN B&W S60ME-C10.5**, **G70ME-C**, **K98MC** (eski), **WinGD X72 / X92-B**, **Mitsubishi UEC-LSE**.
Model adı çözme (MAN B&W): `6 S 60 ME-C 10.5 -GI`
- `6` silindir sayısı · `S` strok tipi (K=kısa, L=orta, S=süper uzun, G=green ultra uzun) · `60` çap cm · `ME` elektronik kontrollü (MC = mekanik kam milli) · `-C` kompakt · `10.5` seri (Mark) · `-GI` gaz enjeksiyonu (LNG), `-LGIM` metanol, `-LGIP` LPG, `-LGIA` amonyak, `-GA` düşük basınç gaz (Otto).

> **Doğrulama işaretleri** (bu dosyada): ✔ = kaynakla teyit edildi · ~ = tipik/yaklaşık değer, motor tipine göre değişir, **kesin değer her zaman o motorun üretici kitabındadır (Instruction Manual / Project Guide)**.

Tipik değerler:
- Çap ~260–980 mm (K98 = 980 mm), strok ~1–3,5+ m (G95ME-C9.6 strok 3.460 mm ✔) ~
- Devir 60–130 rpm; G95ME-C10.5: 70–80 rpm, 11 silindir 75.570 kW / 12 silindir 82.440 kW → silindir başına ~6.870 kW ✔ (MAN Marine Engine Programme)
- Ortalama efektif basınç (MEP) ~17–21 bar, maks. yanma basıncı ~150–200 bar ~ (seriye göre)
- Özgül yakıt tüketimi (SFOC) ~155–170 g/kWh; MAN değerleri LCV 42.700 kJ/kg, 25 °C hava, 1000 mbar ISO koşullarına göredir, garanti toleransı %5 ✔

Sitede her parça için kart şablonu: **Ne işe yarar · Nerede · Malzeme · Nasıl çalışır · Bakım/kontrol · Tipik arızalar · İlgili parçalar**.

---

## A. YAPISAL (SABİT) PARÇALAR

### A1. Bedplate (Temel plakası / yatak)
- **Görev**: Motorun en alt gövdesi; ana yatakları taşır, krank milini yataklar, motor ağırlığını gemi tabanına (tank top) aktarır. Karter yağının toplandığı **oil pan**'ı içerir.
- **Yapı**: Kaynaklı çelik, boyuna kirişler + her ana yatak için enine kiriş (cross girder), dökme çelik yatak yuvaları.
- **Bağlantı**: Temel cıvataları (holding-down bolts) ve **chock**'lar (dökme epoksi reçine chock – ör. Epocast/Chockfast veya çelik chock) ile gemi temeline bağlanır. **Yan takozlar (side chocks)** ve **uç takozlar (end chocks)** yanal/eksenel hareketi önler.
- **Bakım**: Holding-down bolt gerginlik kontrolü, chock çatlak kontrolü, **krank sapma ölçümü (crankshaft deflection)** ile hizalama takibi.
- **Arıza**: Bedplate çatlakları (özellikle yatak yuvası kaynaklarında), chock gevşemesi → krank sapmasının bozulması.

### A2. A-frame / Kolon (Column / Frame box)
- **Görev**: Bedplate üzerine oturur; kroshed kızaklarını (guide) taşır, silindir bloğunu destekler. Krank karterinin (crankcase) yan duvarlarıdır.
- **Üzerindekiler**: **Karter kapıları (crankcase doors)**, **karter emniyet (patlama) valfleri – relief valves**, **yağ buharı (oil mist) dedektörü** emiş noktaları, telescopic pipe yuvaları, platform ve merdivenler.
- **Kroshed kızakları (guides / guide shoes / slippers)**: Kroshed'in yanal kuvvetini taşıyan aşınma yüzeyleri.

### A3. Silindir bloğu (Cylinder frame / Entablature)
- **Görev**: Silindir gömleklerini taşır; **süpürme hava haznesi (scavenge air receiver/space)**, soğutma suyu geçitleri; stuffing box'lar bu bölümün tabanındadır.
- **Malzeme**: Dökme demir veya kaynaklı çelik (yeni motorlar).
- **Üzerindekiler**: Süpürme hava kutusu (scavenge box) muayene kapakları, **süpürme yangın dedektörleri (sıcaklık sensörleri)**, **scavenge drain**, yangın söndürme (buhar/CO₂) bağlantıları, **silindir yağlayıcı (lubricator)** noktaları.

### A4. Tie rod (Gergi cıvataları)
- **Görev**: Bedplate – A-frame – silindir bloğunu birlikte **ön gerilmeli** olarak sıkıştırır. Yanma kuvvetini (kapaktan bedplate'e) taşır; gövde parçalarını sadece basma gerilmesinde tutar.
- **Bakım**: Hidrolik germe aleti (hydraulic jack) ile belirlenen basınçta gerdirme, düzenli kontrol. Gevşek tie rod → kolon çatlağı, ana yatak hasarı.
- **Arıza**: Kırılma (genelde diş kökünde yorulma).

---

## B. HAREKETLİ PARÇALAR (Güç aktarım zinciri)

### B1. Piston
- **Parçalar**:
  - **Piston tepesi (crown)**: Isıya dayanıklı Cr-Mo alaşımlı çelik; üst yüzeyinde **Inconel / sert kaplama (hard-facing)** olabilir. Yanma odası şekli için konkav.
  - **Segman yuvaları (ring grooves)**: Krom kaplı.
  - **Piston eteği (skirt)**: Kısa, dökme demir; bronz bant (sürtünme bandı – ring of bronze) olabilir.
  - **İç soğutma**: Piston kolu içinden gelen **sistem yağı** ile "shaker / cocktail-shaker" (çalkalama) soğutma veya jet soğutma (bore-cooled crown).
- **Segmanlar (piston rings)**: 4–5 adet. En üstteki **CPR (Controlled Pressure Relief)** segman, alt segmanlar; malzeme alaşımlı dökme demir, yüzeyler krom-seramik / Alu-coat kaplı (alıştırma kaplaması).
- **Bakım**: **Süpürme portu muayenesi (scavenge port inspection)** – portlardan segman ve gömlek durumu gözlenir (her ~ay). Piston revizyonu (overhaul) ~16.000–32.000 saat, segman boşluğu (ring gap), yuva boşluğu (groove clearance) ölçümü.
- **Arızalar**: Segman kırılması, segman yapışması (sticking), **blow-by**, piston tepesi yanması (burning – hatalı enjektör), **scuffing** (sürtünmeli aşınma), **micro-seizure**.

### B2. Piston kolu (Piston rod)
- Pistonu kroshed'e bağlar; içinde soğutma yağı giriş/dönüş kanalları (concentric bore) bulunur. Yüzey sertleştirilmiş, taşlanmış.
- Piston tepesine ve kroshed'e cıvata/somun ile bağlanır.

### B3. Stuffing box (Piston kolu salmastra kutusu)
- **Görev**: Piston kolunun silindir bloğu tabanından geçtiği yerde, **süpürme havası/silindir yağı/yanma artıklarının** kartere inmesini ve karter yağının yukarı çıkmasını önler.
- **Yapı**: Bölmeli gövde, içinde yaylı **kazıyıcı (scraper) halkalar** (alt grup: karter yağını geri kazır) ve **sızdırmazlık (sealing) halkaları** (üst grup: süpürme havasını tutar). Arada drenaj boşlukları.
- **Bakım**: Drenaj miktarı takibi, halka boşluk kontrolü. Arıza → sistem yağının kirlenmesi (TBN artışı, viskozite artışı) veya yağ kaybı.

### B4. Kroshed (Crosshead)
- **Görev**: Piston kolunun doğrusal hareketi ile biyelin salınım hareketini birleştirir. Yan kuvveti kızaklara aktarır.
- **Parçalar**: Kroshed pimi (pin), **kroshed yatakları** (beyaz metal kaplı, en ağır yüklenen yatak; 2 zamanlıda yük yönü hiç tersine dönmez → yağ filmi zor oluşur), **guide shoes/slippers** (kızak pabuçları, beyaz metal kaplı).
- **Yağlama**: **Telescopic pipe** (teleskobik boru) veya **mafsallı boru (swing arm)** ile; bazı motorlarda kroshed yağı için ayrı yüksek basınçlı **crosshead booster pump**.
- **Arıza**: Kroshed yatak hasarı (white metal fatigue/wiping), kızak aşınması.

### B5. Biyel kolu (Connecting rod)
- Kroshed'den krank muylusuna; dövme çelik. Üst ucunda kroshed yatak, alt ucunda **krank muylu (bottom end / crankpin) yatağı**.
- **Yatak malzemesi**: İnce cidarlı (thin shell) kalaylı beyaz metal (babbitt) veya alüminyum-kalay, çelik arka kabuk.
- **Bakım**: Yatak boşluğu ölçümü (feeler gauge / dial), biyel cıvatalarının hidrolik gerdirmesi.

### B6. Krank mili (Crankshaft)
- **Yapı**: Yarı-inşa edilmiş (semi-built): dövme muylular (journals) ve krank kolları (webs) **sıkı geçme (shrink fit)** ile birleştirilir. Krank muyluları (crankpins) + ana muylular.
- **Üzerindekiler**: **Baskı yatağı yakası (thrust collar)**, **zincir dişlisi (chain wheel)** veya kam mili tahrik dişlisi, **dönüş dişlisi (turning wheel / flywheel)**, **titreşim damperi** (eksenel – axial vibration damper; burulma – torsional damper, Geislinger), **ayar ağırlıkları (counterweights)**, **moment dengeleyiciler (moment compensators)** – 4–6 silindirli motorlarda 2. derece moment için.
- **Kritik kontrol**: **Krank sapması (deflection)** – her krankın kolları (web) arasına, muylunun karşı tarafına dial gauge (sapma saati) yerleştirilir; krank döndürülerek **Üst (T), sol/egzoz tarafı (P/E), alt (B), sağ/manevra tarafı (S/M)** konumlarında okunur. Krank alt ölü noktadayken biyel saatin önüne geldiği için "alt" okuma biyelin **iki yanından (B1, B2)** alınır ve ortalaması kullanılır → toplam 5 okuma ✔. Dikey sapma = T − B, yatay sapma = P − S. Motor **soğuk ve tam monteli** olmalı ✔. Limitler üretici tablosundadır, genelde **strok başına (mm/m)** verilir ✔. Sapma → hizalama hatası, yatak aşınması, chock çökmesi göstergesi.
- **Shrink fit kayması (slippage)**: Referans işaretleri (mark) kontrolü; motor yanlış başlatma / su darbesi sonrası olabilir.

### B7. Ana yataklar (Main bearings)
- Bedplate'teki yuvalarda; üst kapak (bearing cap) + ince cidarlı yatak kabukları. Hidrolik gergili cıvatalar veya **jack bolts**.
- **Bakım**: Boşluk ölçümü (feeler veya "bumping"), yatak sıcaklık sensörleri (**bearing temperature monitoring – BTM**), **yatak aşınma izleme (BWM – Bearing Wear Monitoring)** sensörleri.

### B8. Baskı (itme) yatağı (Thrust bearing)
- **Görev**: Pervanenin ürettiği itme kuvvetini krank milinden gemi gövdesine aktarır. Motorun kıç ucunda, bedplate'e entegre.
- **Tip**: **Michell / Kingsbury** segmanlı (tilting pad) yatak: thrust collar'ın iki yüzünde ileri (ahead) ve geri (astern) pabuçlar.
- **Arıza**: Pabuç beyaz metal erimesi (yağ kesilmesi), sıcaklık alarmı.

### B9. Dönüş (virador) donanımı (Turning gear)
- Elektrik motoru + redüktör + volan dişlisine kavrayan pinyon. Bakımda krankı yavaşça çevirmek için. **Kilitleme (interlock)**: Turning gear takılıyken motor çalıştırma havası verilemez.

---

## C. SİLİNDİR ÜNİTESİ

### C1. Silindir gömleği (Cylinder liner)
- **Görev**: Pistonun çalıştığı yüzey; yanma odası duvarı.
- **Malzeme**: Alaşımlı dökme demir (perlitik, vanadyum/bor katkılı), honlanmış / dalgalı işlenmiş (wave-cut) yüzey.
- **Bölümler**: Üst kısım **bore-cooled** (delikli soğutmalı) kalın yaka; ortada **silindir yağlama noktaları (quills)**; altta **süpürme portları** (teğetsel açılı → hava girdabı / swirl).
- **Soğutma**: HT (yüksek sıcaklık) ceket suyu, **soğutma ceketi (cooling jacket)**; **anti-polishing ring (cut-down / APR)** üst kısımda karbon birikimini kazır.
- **Bakım**: **Gömlek aşınma ölçümü (liner calibration)** – içi ölçüm tahtası (template) ve mikrometre ile farklı yüksekliklerde ve iki eksende; her seferinde aynı noktalar, aynı alet, aynı sıcaklık ✔. Aşınma oranı: ~0,1 mm/1000 saat normal, >0,3 mm/1000 saat anormal ✔. Değişim limiti genelde **çapın ~%0,6–0,8'i** (büyük motorlarda %1'e kadar görülür) – **geçerli olan üretici limitidir** ✔.
- **Arızalar**: **Soğuk korozyon (cold corrosion)** – kükürtlü yakıtta sülfürik asit yoğuşması; **cilalanma (bore polish)**, **scuffing**, **çatlak**, **kavitasyon** (su tarafı).

### C2. Silindir yağlama sistemi (Cylinder lubrication)
- **Görev**: Gömlek-segman arasını yağlar, kükürt asidini nötrler (yüksek **BN – Base Number** yağ: BN 15–140).
- **Sistemler**: Eski: mekanik lubricator (kam tahrikli). Yeni: **MAN Alpha Lubricator** (elektronik, hidrolik pompa ile zamanlı enjeksiyon, **ACC – Adaptive Cylinder oil Control** kükürt oranına göre doz), **WinGD Pulse Lubrication**, **Hans Jensen Hj Lubtronic** (SIP – swirl injection principle).
- Silindir yağı **tek kullanımlıktır** – yanar veya drenajdan atılır.
- **Takip**: **Scavenge drain oil analizi** – Fe (demir) ppm ve kalan BN ölçümü → doz ayarı ("sweep test").

### C3. Silindir kapağı (Cylinder cover / head)
- Dövme çelik; bore-cooled. **Hidrolik gergili kapak saplamaları** (cylinder cover studs) ile bloğa bağlanır.
- **Üzerindekiler**:
  - **Egzoz valfi** (merkezde, tek adet)
  - **Yakıt valfleri** (2–3 adet, çevresel)
  - **Hava başlatma valfi** (starting air valve)
  - **Emniyet valfi** (cylinder relief valve) – aşırı basınçta (~yanma basıncı + %10–20) açılır
  - **İndikatör musluğu (indicator cock)** – basınç diyagramı (P-V / P-θ) için; yeni motorlarda **PMI / CoCoS sensörleri**
  - Gaz yakıtlılarda: **gaz enjeksiyon valfleri**, çift cidarlı gaz boruları, **pilot yakıt valfi**

### C4. Egzoz valfi (Exhaust valve)
- **Yapı**: Valf mili (spindle – Nimonic 80A / sert kaplamalı), valf yuvası (bottom piece – su soğutmalı), valf kafesi (housing), **hava yayı (air spring)** – mekanik yay yerine basınçlı hava ile kapatma.
- **Açma**: **Hidrolik itme (hydraulic push rod)** – MC motorda kam mili tahrikli aktüatör pompası; ME motorda **HCU (Hydraulic Cylinder Unit)** + **FIVA valfi** ile elektronik.
- **Döndürme (rotation)**: Egzoz gazının çarptığı **kanatçıklar (vane wheel / spinner)** ile valf döner → eşit aşınma, karbon temizliği.
- **Bakım**: Taşlama (grinding), yuva oturma kontrolü, **valf düşme (lift) ve kapanma süresi** takibi. Overhaul ~16.000–24.000 saat (W-seat / DuraSpindle ile daha uzun).
- **Arıza**: Valf yanması (burnt valve – kötü oturma, egzoz sıcaklığı yükselir), hava yayı kaçağı, valf kırılması.

### C5. Yakıt valfi / Enjektör (Fuel valve)
- **Yapı**: Nozul (delikli – 5–7 delik), **slide valve / mini-sac** tasarımı (damla yapmayı önler), iğne (needle/spindle), yay, kafa.
- **Açılma basıncı**: MAN eğitim dokümanlarında 300 bar ve 350 bar (toleranslı) değerleri geçer ~ – motor tipine göre kitaba bak. Enjeksiyon basıncı yüke bağlı ~600–1000 bar ~.
- **Slide (sürgülü) fuel valve**: MAN'ın 46–98 cm çaplı motorlarında standart ✔. "Sac volume" (nozul ucundaki ölü hacim) yok → damla yapmaz, yakıt tüketimi ve kurum azalır ✔. Test uyarısı: nozul ve kesme mili temiz değilse açılma basıncı yanlış (≈%55, ~200 bar) okunabilir ✔ (MAN Service Letter SL03-418); tekrarlı test valfe zarar verebilir.
- **Soğutma**: Yakıt sirkülasyonu (MAN) veya ayrı soğutma.
- **Bakım**: **Enjektör test cihazında (test pump)** açılma basıncı, püskürtme şekli, sızdırmazlık testi; ~4.000–8.000 saatte bir.
- **Arıza**: Damla yapma (dribbling) → afterburning, piston yanması; nozul tıkanması; iğne sıkışması.

### C6. Hava başlatma valfi (Starting air valve)
- Her silindir kapağında; **pilot hava** ile açılır, **ana hava (30 bar)** pistonu iter. Zamanlama: **starting air distributor** (MC) veya elektronik (ME).
- **Arıza**: Kaçak → başlatma hava borusunun ısınması → **başlatma havası hattı patlaması** riski. Hatta **alev tutucu (flame arrester)** ve **patlama diski (bursting disc)** bulunur.

---

## D. YAKIT ENJEKSİYON VE KONTROL

### D1. MC (mekanik) motorda
- **Kam mili (camshaft)**: Krank milinden **zincir tahrikli (chain drive)** – zincir, gergi (chain tightener), kılavuzlar. Kam milinde yakıt kamı, egzoz kamı.
- **Yakıt pompası (Bosch tipi, jerk pump)**: Helis (helix) kontrollü piston-silindir (plunger & barrel). **VIT (Variable Injection Timing)** – yük ile enjeksiyon zamanı ayarı. **Puncture valve** – acil durdurmada yakıtı keser. **Fuel rack (kremayer)** – regülatörden yakıt miktarı.
- **Yüksek basınç borusu** – çift cidarlı (sızıntı alarmlı).
- **Regülatör (Governor)**: Woodward UG-40 (hidromekanik) veya elektronik (Kongsberg/Norcontrol, Woodward PG-EG).

### D2. ME (elektronik) motorda – kam mili YOK
- **HPS (Hydraulic Power Supply)**: Motor tahrikli ve/veya elektrikli pompalar (yedekli – standby pompalarla), **sistem yağını** ME-C'de **~300 bar**'a yükseltir ✔ (MAN Project Guide). Eski nesil ME'de 175–250 bar değerleri geçer. HPS–HCU arası borular çift cidarlı, kaçak dedektörlü ✔. Hidrolik yağ **otomatik ince filtre (6 µm)** üzerinden geçer.
- **HCU – Hydraulic Cylinder Unit (her silindire 1)**:
  - **Akümülatörler** (azot dolu)
  - **ELFI** (elektronik yakıt valfi) / **FIVA valfi** (Fuel Injection Valve Actuation – yakıt + egzoz kontrolü)
  - **Yakıt basınç yükseltici (fuel booster)** – hidrolik piston yakıtı 800–1000 bar'a çıkarır
  - **Egzoz valfi aktüatörü** – ELVA valfi
- **ECS – Engine Control System**: **ECU (Engine Control Unit)**, **CCU (Cylinder Control Unit)** her silindir, **ACU (Auxiliary Control Unit)**, **EICU (Engine Interface Control Unit)**, **MOP (Main Operating Panel)** ekranı. **Krank açı sensörleri (tacho / angle encoders)**.
- Avantaj: Enjeksiyon zamanı, miktarı, egzoz valf açılışı yazılımla ayarlanır → düşük yakıt tüketimi, düşük yükte duman yok, "Economy / Emission / Low-load" modları.

### D3. WinGD / Sulzer RT-flex – Common rail
- **Yakıt common rail** (~1000 bar) ve **servo yağ rail** (~200 bar, egzoz valfleri için), **yakıt besleme ünitesi (supply unit)** – krank tahrikli yakıt pompaları, **ICU (Injection Control Unit)** her silindir, **WECS / UNIC** kontrol sistemi.

### D4. Gaz yakıtlı motorlar (çift yakıt – dual fuel)
- **ME-GI (Diesel prensibi, yüksek basınç)**: Gaz ~300 bar'da doğrudan silindire enjekte edilir; ateşleme pilot yakıt ile. Bileşenler: **FGSS (Fuel Gas Supply System – yüksek basınç pompası/kompresör)**, **GVU (Gas Valve Unit)**, **ELGI valfi**, **çift cidarlı gaz boruları + havalandırma (ventilation)**, **gaz kaçak dedektörleri**, **inert gaz (N₂) temizleme (purging)**.
- **WinGD X-DF (Otto prensibi, düşük basınç)**: Gaz <16 bar ile sıkıştırma zamanının başında gömlek ortasından verilir; ön yanma odası (pre-chamber) ile pilot ateşleme. Metan kaçağı (methane slip) sorunu – **iCER** (soğutulmuş egzoz gazı geri dolaşımı) ile ~%50 azaltılır. X-DF-HP yüksek basınç versiyonu da var.
- **Metanol (ME-LGIM, X-DF-M)**: Metanol sıvı halde ~500 bar ile; korozyona dayanıklı malzeme, çift cidarlı borular, N₂ temizleme.
- **Amonyak (ME-LGIA, X-DF-A)**: Toksik → sıkı kaçak kontrolü, **ammonia release mitigation**, N₂O ve NH₃ kaçak (slip) yönetimi; ~%5 pilot yağ. İlk ticari motorlar 2026'da servise giriyor.

---

## E. HAVA VE EGZOZ SİSTEMİ (Motor üstü)

### E1. Turboşarj (Turbocharger)
- **Üreticiler**: Accelleron (eski ABB Turbo – A100/A200 serisi, TPL), Everllence/MAN (TCA, TCR), Mitsubishi (MET), KBB, Napier.
- **Yapı**:
  - **Türbin tarafı (sıcak)**: Gaz giriş kasası (gas inlet casing), **nozul halkası (nozzle ring)**, **türbin çarkı (turbine wheel / blades)**, gaz çıkış kasası. Tip: **eksenel (axial)** büyük motorlarda, **radyal** küçüklerde.
  - **Kompresör tarafı (soğuk)**: **Hava filtresi/susturucu (silencer)**, **kompresör çarkı (impeller / inducer)**, **difüzör**, salyangoz (volute) kasası.
  - **Rotor mili** ve **yataklar**: Kaymalı yatak (plain bearings – motor sistem yağı ile, harici yağlı) veya rulmanlı (ball bearing, kendi yağ haznesi).
  - **Labirent contalar**, **sızdırmazlık havası**.
- **Çalışma**: Egzoz enerjisi türbini çevirir (10.000–20.000+ rpm büyüklerde), kompresör havayı 3,5–5 bar (abs) süpürme basıncına sıkıştırır.
- **Temizlik**: **Kompresör su yıkaması** (çalışırken – su püskürtme), **türbin yıkaması**: ıslak (water washing – düşük yükte) veya **kuru yıkama (dry cleaning – ceviz kabuğu / granül)** – HFO'da her 24–50 saat.
- **Özel sistemler**: **VTA (Variable Turbine Area – değişken nozul)**, **turbocharger cut-out** (düşük yükte bir T/C'yi devre dışı bırakma), **EGB (Exhaust Gas Bypass)**, **TCS-PTG (güç türbini)**.
- **Arızalar**: **Surging (pompalama/öksürme)** – kirli hava soğutucu, kirli nozul, ani yük değişimi; yatak hasarı; kanat kırılması; aşırı hız; rotor dengesizliği → titreşim.
- **Bakım**: Rotor çekme, yatak değişimi (~25.000–50.000 saat), dengeleme, nozul halkası değişimi.

### E2. Süpürme hava soğutucusu (Scavenge air cooler / Intercooler)
- **Görev**: Turbo'dan çıkan ~180–220 °C havayı ~35–45 °C'ye soğutur → hava yoğunluğu ↑, güç ↑, NOx ↓.
- **Yapı**: Kanatlı (finned) borulu eşanjör; tatlı su (LT sistemi) veya deniz suyu ile. Ardından **su ayırıcı (water mist catcher / demister)** – yoğuşan suyu ayırır; **drenaj** (otomatik).
- **Bakım**: Hava tarafı kimyasal temizlik, su tarafı borulama; hava tarafı basınç düşümü (ΔP) takibi.

### E3. Süpürme hava haznesi (Scavenge air receiver)
- Soğutulmuş havayı toplar ve silindirlere dağıtır. İçinde **geri dönüşsüz (non-return) flap valfler** – her silindir grubuna.
- **Yardımcı fanlar (auxiliary blowers)**: Elektrik motorlu; düşük yükte (< %30–40) ve başlangıçta turbo yetersizken otomatik çalışır.
- **Süpürme yangını (scavenge fire)**: Hazne ve portlarda birikmiş silindir yağı/karbonun blow-by ile tutuşması. **Belirtiler**: egzoz sıcaklığı yükselir, süpürme sıcaklık alarmı, siyah duman, turbo surge. **Müdahale**: yükü düşür, silindir yağını artır, o silindirin yakıtını kes; büyükse motor durdurulur ve sabit söndürme (buhar/CO₂/su sisi). **Önleme**: Drenaj kontrolü, düzenli port muayenesi ve temizlik.

### E4. Egzoz manifoldu / Egzoz hazne (Exhaust receiver)
- Silindirlerden egzozu toplayıp turbo'ya iletir; **eş-basınç (constant pressure)** sistemi büyük motorlarda. Yalıtımlı, **genleşme körükleri (compensators/bellows)**.
- **Egzoz sıcaklık sensörleri** (her silindir çıkışı, T/C giriş/çıkış) – arıza teşhisinde en önemli göstergeler.

---

## F. MOTOR ÜZERİ EMNİYET VE İZLEME

| Sistem | Ne yapar |
|---|---|
| **Oil Mist Detector (OMD)** – ör. Graviner, Schaller Visatron | Karterdeki yağ buharı yoğunluğunu (opaklık) ölçer; sıcak nokta (hot spot) → yağ buharı → **karter patlaması** riskini önceden yakalar. Alarm → yavaşlatma (slowdown). |
| **Crankcase relief valves** | Karter patlamasında basıncı tahliye eder, **alev tutucu** ile alevi dışarı salmaz; patlama sonrası kapanarak hava girişini (ikincil patlama) engeller. Silindir çapı **≥ 200 mm** veya karter hacmi **≥ 0,6 m³** olan motorlarda zorunlu ✔; çap > 300 mm motorlarda her krank bölmesinde (kapıda) bir valf; toplam serbest alan **≥ 115 cm²/m³** karter hacmi ✔ (SOLAS II-1/27 ve klas kuralları). |
| **Bearing temp / BWM / Water-in-oil sensör** | Yatak sıcaklık ve aşınma izleme |
| **Scavenge fire detection** | Süpürme haznesinde sıcaklık sensörleri |
| **Overspeed trip** | Aşırı devirde (~%107–110) yakıtı keser |
| **Shut down / Slow down** | Yağ basıncı düşük, aşırı hız, thrust yatak sıcaklık → shut down; diğer alarmlar → slow down |
| **Emergency stop** | Puncture valfleri veya ECS ile anında yakıt kesme |
| **Cylinder relief valve** | Silindir aşırı basınç |
| **PMI / CoCoS-EDS** | Silindir basınç ölçüm ve performans analizi (Pmax, Pcomp, MIP) |

---

## G. MOTOR ÇALIŞTIRMA VE TERS ÇEVİRME (Reversing)

1. **Hazırlık**: Ön ısıtma (ceket suyu ≥ 60 °C), yağ pompaları, yakıt sirkülasyonu (HFO ısıtılmış), silindir yağlayıcı ön yağlama, virador ayrılmış, **indicator cock'lar açık – hava ile "blow-through"** (silindirde su var mı kontrol), sonra kapalı; **"turning on air"** (yakıtsız havayla çevirme).
2. **Başlatma**: Ana hava valfi (main starting valve) açılır, **starting air distributor** sırasıyla silindir hava valflerini açar; ~%15–25 devirde yakıt verilir.
3. **Ters çevirme (MC)**: Kam milindeki yakıt kam makarası (roller) **reversing servo** ile kaydırılır (veya kam mili açısal kaydırılır); hava distribütörü de tersine alınır. **ME**: yazılım ile.
4. **Kontrol yerleri**: **Köprü (Bridge – ACS / telegraph)** → **ECR** → **Lokal (Emergency control stand – motor yanında)**.
5. **Kritik devir bölgesi (barred speed range)**: Burulma titreşimi nedeniyle uzun süre çalışılmaz.

---

## H. TİPİK BAKIM PERİYOTLARI (yaklaşık, üreticiye göre değişir)

| İş | Periyot |
|---|---|
| Süpürme portu muayenesi | 2–4 hafta / ~500–1000 saat |
| Scavenge drain analizi | Haftalık |
| Turbo kuru yıkama | 24–50 saat (HFO) |
| Krank sapma ölçümü | 3–6 ay, kuru havuz öncesi/sonrası |
| Yakıt valfi testi | 4.000–8.000 saat |
| Egzoz valfi overhaul | 16.000–24.000+ saat |
| Piston overhaul / gömlek kalibrasyonu | 16.000–32.000 saat |
| Ana/biyel yatak kontrolü | 16.000–32.000 saat veya şüphe halinde |
| Karter muayenesi (crankcase inspection) | Her fırsatta, aylık–3 aylık |
| Sistem yağı analizi (laboratuvar) | 3 ayda bir |
