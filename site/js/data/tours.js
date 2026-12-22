// Kontrol turları: ana makine çalıştırma öncesi, jeneratör turu, yat kalkış öncesi.
// Örnek listelerdir; gerçekte motor kitabı, şirket prosedürü ve sorumlu makinist geçerlidir.
// Viewer, sayfanın modelinde bulunmayan parçaların adımlarını kendiliğinden atlar.

export const TOUR_2T = {
  title: 'Çalıştırma öncesi hazırlık', short: 'Çalıştırma öncesi',
  steps: [
    { part: 'turning-gear', baslik: 'Virador ayrıldı mı?', kontrol: [
      'Dönüş donanımı (virador) volandan ayrılmış ve kilitli', 'Virador takılıyken başlatma havası verilemez (kilitleme) – göstergeyi kontrol et',
    ] },
    { part: 'jcw-pipes', baslik: 'Ceket suyu', kontrol: [
      'Ön ısıtma açık; ceket suyu sıcaklığı motor kitabındaki çalıştırma değerinde ~', 'Genleşme tankı seviyesi normal, sistemin havası alınmış',
    ] },
    { part: 'lo-inlet', baslik: 'Sistem yağı', kontrol: [
      'Yağ pompası çalışıyor, motor giriş basıncı normal', 'Sump tankı seviyesi, yağ sıcaklığı',
    ] },
    { part: 'piston-cool-check', baslik: 'Piston soğutma yağı', kontrol: [
      'Her silindirde piston soğutma yağı akıyor (gözetleme camları / alarm yok)',
    ] },
    { part: 'fuel-pipes', baslik: 'Yakıt sistemi', kontrol: [
      'Yakıt devir daimde, sıcaklık / viskozite hedefte', 'Yüksek basınç boru kaçak alarmı yok',
    ] },
    { part: 'cyl-lub', baslik: 'Silindir yağlama', kontrol: [
      'Silindir yağı ölçüm tankı dolu', 'Lubricator ön yağlama yapıldı, alarm yok',
    ] },
    { part: 'start-air-pipe', baslik: 'Başlatma ve kontrol havası', kontrol: [
      'Hava tüpleri dolu (~30 bar ~), tüp ve hat drenajları yapıldı', 'Kontrol havası ve hava yayı havası basıncı normal',
    ] },
    { part: 'indicator-cock', baslik: 'Hava ile çevirme (blow-through)', kontrol: [
      'İndikatör muslukları açık; motor havayla birkaç tur çevrilir', 'Musluklardan su veya yakıt fışkırıyor mu? Varsa çalıştırma, sebebini bul', 'Sonra musluklar kapatılır',
    ], not: 'Silindirde su veya yakıt varken çalıştırmak hidrolik kilit ve ağır hasar yapar.' },
    { part: 'scav-drain', baslik: 'Süpürme drenajları', kontrol: [
      'Süpürme boşluğu drenajları açık', 'Yardımcı fanlar (blower) otomatikte',
    ] },
    { part: 'local-stand', baslik: 'Kumanda yeri ve köprü ile iletişim', kontrol: [
      'Kontrol yeri doğru (köprü / ECR / lokal)', 'Telgraf ve iletişim testi yapıldı; köprüden izin alındı',
    ] },
  ],
};

export const TOUR_4T = {
  title: 'Jeneratör turu ve çalıştırma öncesi', short: 'Jeneratör turu',
  steps: [
    { part: 'oil-sump', baslik: 'Yağ seviyesi', kontrol: ['Seviye çubuğunda yağ seviyesi; yağın rengi (süt rengi = su)'] },
    { part: 'prelube-pump', baslik: 'Ön yağlama', kontrol: ['Bekleyen jeneratörde ön yağlama pompası çalışıyor', 'Ön yağlama yoksa otomatik başlatma engellenebilir ~'] },
    { part: 'water-pumps', baslik: 'Soğutma suyu', kontrol: ['HT su ön ısıtması açık, sıcaklık normal', 'Genleşme tankı seviyesi'] },
    { part: 'fuel-filter', baslik: 'Yakıt', kontrol: ['Yakıt basıncı, filtre fark basıncı', 'Yüksek basınç borularında kaçak alarmı yok'] },
    { part: 'start-motor', baslik: 'Başlatma havası', kontrol: ['Hava basıncı yeterli, hat drenajı yapıldı'] },
    { part: 'indicator-cock', baslik: 'Uzun beklemeden sonra', kontrol: ['İndikatör muslukları açılıp motor çevrilir; su / yakıt kontrolü, sonra kapat'] },
    { part: 'local-panel', baslik: 'Kontrol paneli', kontrol: ['Alarm yok; mod (otomatik / elle) doğru', 'Acil durdurma butonu erişilebilir'] },
    { part: 'gen-gauges', baslik: 'Çalışırken', kontrol: ['Silindir egzoz sıcaklıklarını karşılaştır (biri ayrılıyorsa enjektör / valf)', 'Yağ basıncı ve sıcaklık, HT / LT su sıcaklıkları'] },
    { part: 'avr', baslik: 'Elektrik değerleri', kontrol: ['Frekans ve gerilim normal', 'Paralel çalışmada kW ve kVAr paylaşımı dengeli'] },
    { part: 'breather', baslik: 'Karter havalandırma', kontrol: ['Havalandırmadan gelen duman miktarı (artış = blow-by) ~'] },
    { part: 'alt-housing', baslik: 'Alternatör', kontrol: ['Hava girişleri açık; duruşta ısıtıcı açık', 'Yatak sesi / sıcaklığı'] },
  ],
};

export const TOUR_YAT = {
  title: 'Kalkış öncesi motor kontrolü', short: 'Kalkış öncesi',
  foot: 'Örnek kontrol listesidir; teknenin ve motorun kullanım kitabı geçerlidir.',
  steps: [
    { part: 'bilge-blower', baslik: 'Benzin buharı – blower', kontrol: ['Motoru çalıştırmadan önce blower\'ı 4 dakika çalıştır ✔', 'Motor bölmesinde benzin kokusu varsa ÇALIŞTIRMA'], not: '✔ 33 CFR 183.610 uyarı etiketi.' },
    { part: 'seacock', baslik: 'Deniz suyu girişi', kontrol: ['Seacock açık (kapalı unutmak aşırı ısınmanın en sık sebebi)'] },
    { part: 'strainer', baslik: 'Deniz suyu süzgeci', kontrol: ['Süzgeç temiz, kapak contası sızdırmaz'] },
    { part: 'oil-sump', baslik: 'Motor yağı', kontrol: ['Seviye çubuğunda yağ seviyesi; süt rengi = su girişi'] },
    { part: 'heat-exchanger', baslik: 'Soğutma suyu (tatlı su devresi)', kontrol: ['Genleşme tankında seviye (kapağı motor soğukken aç ~)'] },
    { part: 'alternator', baslik: 'Kayış', kontrol: ['Kayış gerginliği, çatlak; yedek kayış teknede'] },
    { part: 'racor', baslik: 'Yakıt ön filtresi', kontrol: ['Şeffaf haznede su / tortu yok; varsa boşalt'] },
    { part: 'fuel-line', baslik: 'Yakıt hattı', kontrol: ['Yeterli yakıt, tank havalandırması açık', 'Primer balonuyla yakıtı doldur (sertleşene kadar)'] },
    { part: 'oil-injection', baslik: '2 zamanlı yağ', kontrol: ['Yağ tankı dolu; alarm yok'] },
    { part: 'bilge-pump-yat', baslik: 'Sintine', kontrol: ['Sintine kuru; sintine pompası çalışıyor', 'Sintinede yağ varsa kaynağını bul'] },
    { part: 'sd-diaphragm', baslik: 'Saildrive diyaframı', kontrol: ['Diyafram su alarmı yok; çevresi kuru'] },
    { part: 'battery', baslik: 'Akü', kontrol: ['Akü şalteri açık, gerilim yeterli'] },
    { part: 'kill-switch', baslik: 'Acil stop', kontrol: ['Acil stop ipi takılı (bileğe / can yeleğine)'] },
    { part: 'controls', baslik: 'Kumanda', kontrol: ['Kumanda kolu boşta (motor sadece boşta çalışır)'] },
    { part: 'propeller', baslik: 'Pervane', kontrol: ['Pervanede hasar, ip / misina dolanması yok'] },
    { part: 'jet-intake', baslik: 'Jet emişi', kontrol: ['Emiş ızgarası ve kanal temiz (ip, poşet, yosun)'] },
    { part: 'telltale', baslik: 'Çalıştırdıktan sonra – kontrol suyu', kontrol: ['Kontrol suyu (tell-tale) geliyor mu? Gelmiyorsa motoru durdur ✔'] },
    { part: 'exhaust-thru', baslik: 'Çalıştırdıktan sonra – egzozdan su', kontrol: ['Egzoz çıkışından soğutma suyu geliyor mu? Gelmiyorsa hemen durdur', 'Göstergeler: yağ basıncı, sıcaklık, şarj'] },
  ],
};

export const TOUR_LNG = {
  title: 'Buhar tesisi turu', short: 'Tesis turu',
  steps: [
    { part: 'ecr-lng', baslik: 'Kontrol odası', kontrol: ['Kazan yükü, buhar basıncı ve sıcaklığı, su seviyeleri', 'Gaz yakma modu (gaz / akaryakıt / karışık), tank basınçları', 'Gaz algılama paneli: alarm yok'] },
    { part: 'main-boiler', baslik: 'Ana kazanlar', kontrol: ['İki su seviye göstergesi birbiriyle ve uzaktan göstergeyle uyumlu', 'Kazan suyu testi sonuçları (fosfat, pH, klorür, iletkenlik)', 'Buhar ve su kaçağı, kazan dış kaplaması'], not: 'Kazanda en tehlikeli durum düşük su seviyesidir.' },
    { part: 'burner', baslik: 'Kazan önü – brülörler', kontrol: ['Alev rengi ve kararlılığı (gözetleme camından)', 'Gaz brülör valflerinde kaçak yok; akaryakıt atomizörleri'] },
    { part: 'master-gas-valve', baslik: 'Gaz valf üniteleri', kontrol: ['Ünite odası havalandırması çalışıyor, gaz dedektörü alarm vermiyor', 'Gaz basıncı normal'] },
    { part: 'hp-turbine', baslik: 'Ana türbinler', kontrol: ['Titreşim ve rotor eksenel konumu', 'Conta buharı basıncı; yatak sıcaklıkları'] },
    { part: 'main-condenser', baslik: 'Ana kondenser', kontrol: ['Vakum değeri', 'Salinometre (tuzluluk) – deniz suyu kaçağı yok', 'Sıcak kuyu seviyesi'] },
    { part: 'condensate-pump', baslik: 'Kondens pompaları', kontrol: ['Basma basıncı, salmastra (vakuma hava girmesin)'] },
    { part: 'deaerator', baslik: 'Deaeratör', kontrol: ['Seviye ve basınç normal'] },
    { part: 'main-feed-pump', baslik: 'Besleme pompaları', kontrol: ['Basma basıncı, titreşim, yağlama', 'Yedek pompa otomatikte'] },
    { part: 'reduction-gear', baslik: 'Redüksiyon dişlisi ve şaft', kontrol: ['Yağ basıncı ve sıcaklığı', 'Ara şaft yatak sıcaklıkları'] },
    { part: 'turbo-gen', baslik: 'Türbo jeneratörler', kontrol: ['Yük, frekans, gerilim', 'Titreşim, yağ'] },
    { part: 'gcu', baslik: 'GCU', kontrol: ['Çalışıyorsa alev ve sıcaklıklar normal'] },
  ],
};
