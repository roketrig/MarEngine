// Makine dairesi vardiya turu – yağcı / makinist için örnek kontrol noktaları.
// Genel uygulama; gerçek gemide şirket SMS'i ve baş makinistin talimatları geçerlidir.
// Kaynaklar: denizcilik akademisi vardiya eğitim materyalleri (Mass. Maritime STCW görevleri), ICS Engine Room Procedures Guide, KAYNAKLAR.md
export const TOUR = [
  { part: 'ecr', baslik: 'Kontrol odası – vardiyayı devralma', kontrol: [
    'Alarm listesi: aktif ve son vardiyada gelen alarmlar, nedenleri',
    'Çalışan makineler: hangi jeneratör, hangi pompa, hangi separatör çalışıyor',
    'Ana makine devri, yükü, egzoz sıcaklıkları; son vardiyanın kayıt defteri (log)',
    'Devam eden iş, transfer veya özel talimat var mı (baş makinist talimat defteri)',
  ], not: 'Vardiya devri yerinde ve konuşarak yapılır; anlaşılmayan bir durumda devralma tamamlanmaz.' },
  { part: 'main-engine', baslik: 'Ana makine – lokal tur', kontrol: [
    'Yağ, soğutma suyu ve yakıt giriş basınç / sıcaklıkları; silindirler arası egzoz sıcaklık farkı',
    'Kaçaklar: yakıt (yüksek basınç boruları, sızıntı alarmı), yağ, su; olağandışı ses veya titreşim',
    'Süpürme hava haznesi drenajları açık ve akıyor mu; turbo yağ seviyesi / basıncı',
    'Silindir yağlayıcıları çalışıyor mu; günlük silindir yağı tüketimi',
  ] },
  { part: 'lo-sump', baslik: 'Sistem yağı dip tankı ve yağ pompaları', kontrol: [
    'Dip tank sondajı / seviye (ani düşüş = kaçak, ani artış = su veya yakıt karışması)',
    'Çalışan yağ pompasının basma basıncı, yedek pompanın otomatikte olduğu',
    'Otomatik filtre yıkama sıklığı (artıyorsa yağda kirlenme)',
  ] },
  { part: 'purifier', baslik: 'Separatör odası', kontrol: [
    'Besleme sıcaklığı ve debi (yakıt için ısıtıcı sıcaklığı)',
    'Titreşim ve ses; su çıkışından yağ gelmiyor mu (su contası)',
    'Tortu atma (desludge) çevrimi normal mi; çamur tankı seviyesi',
    'Damlama tavasında yağ birikmesi yok mu',
  ] },
  { part: 'fuel-module', baslik: 'Yakıt besleme modülü', kontrol: [
    'Viskozite / sıcaklık değeri hedefte mi, filtre fark basıncı (ΔP)',
    'Besleme ve devir daim pompası basınçları; kaçak',
    'Yakıt değişimi (HFO ↔ MGO) yapılıyorsa sıcaklık değişim hızı en fazla 2 °C/dk ✔',
  ] },
  { part: 'service-tank', baslik: 'Çökeltme ve servis tankları (üst platform)', kontrol: [
    'Seviye camlarından seviye; sıcaklık',
    'Dip drenajından su ve tortu alma (çamur tankına) – kayda geçir',
    'Hızlı kapama valfleri açık konumda ve hava basıncı var',
  ] },
  { part: 'genset', baslik: 'Dizel jeneratörler', kontrol: [
    'Yağ seviyesi, yağ basıncı, soğutma suyu sıcaklıkları, egzoz sıcaklıkları',
    'Yük ve yük paylaşımı (kW, akım), frekans ve gerilim',
    'Bekleyen jeneratör: ön yağlama çalışıyor, ön ısıtma açık, otomatik başlatmaya hazır',
    'Kaçak, titreşim; damlama tavaları temiz',
  ] },
  { part: 'central-cooler', baslik: 'Merkezi soğutucular ve deniz suyu pompaları', kontrol: [
    'LT su sıcaklığı; soğutucu giriş / çıkış sıcaklık farkı (değişirse kirlenme)',
    'Deniz suyu pompası basma basıncı; süzgeç durumu',
    'Genleşme tankı seviyesi (değişim kaçak veya karışmayı gösterir)',
  ] },
  { part: 'air-receiver', baslik: 'Hava kompresörleri ve hava tüpleri', kontrol: [
    'Tüp basınçları (başlatma havası ~30 bar ~), kompresörlerin otomatik çalışması',
    'Tüp ve ayırıcı drenajları (su ve yağ birikmesin)',
    'Kompresör yağ seviyesi, basma sıcaklığı, emniyet valfleri',
  ] },
  { part: 'aux-boiler', baslik: 'Kazan ve sıcak kuyu', kontrol: [
    'Su seviye göstergeleri (iki gösterge birbiriyle uyumlu mu), buhar basıncı',
    'Brülör alevi ve yanma; besleme pompası',
    'Sıcak kuyuda yağ var mı (ısıtma serpantini kaçağı belirtisi)',
  ] },
  { part: 'fwg', baslik: 'Tatlı su üretici ve hidrofor', kontrol: [
    'Vakum ve tuzluluk (salinometre) değeri; üretilen su miktarı',
    'Tatlı su tank seviyeleri; hidrofor basıncı',
  ] },
  { part: 'bilge-well', baslik: 'Sintine kuyuları ve OWS', kontrol: [
    'Sintine kuyuları kuru mu; yüksek seviye alarmı yok',
    'Sintine tutma tankı ve çamur tankı seviyeleri',
    'OWS çalışıyorsa 15 ppm ölçer değeri ✔; tüm işlemler Yağ Kayıt Defteri\'ne',
  ], not: 'Sintineye yağlı suyu OWS dışında herhangi bir yoldan denize vermek ağır suçtur.' },
  { part: 'int-shaft', baslik: 'Şaft hattı ve kıç tüp', kontrol: [
    'Ara şaft yataklarının sıcaklığı ve yağ seviyesi',
    'Kıç tüp yağ tankı seviyesi (tüketim artışı conta kaçağını gösterir)',
    'Şaft topraklama fırçası temas ediyor mu',
  ] },
  { part: 'steering-gear', baslik: 'Dümen makinesi dairesi', kontrol: [
    'Hidrolik yağ tankı seviyesi, kaçak, olağandışı ses',
    'Çalışan / yedek pompa ünitesi; dümen açı göstergesi köprü ile uyumlu',
    'Acil dümen telefonu ve talimatı yerinde',
  ] },
  { part: 'sounding-pipe', baslik: 'Tank sondajları', kontrol: [
    'Yakıt, yağ, çamur ve sintine tanklarının sondajı; sondaj defterine kayıt',
    'Sondaj kapaklarını ölçümden sonra kapat ✔',
    'Beklenmeyen seviye değişimini hemen vardiya makinistine bildir',
  ] },
  { part: 'emg-gen', baslik: 'Acil jeneratör ve emniyet donanımları (periyodik)', kontrol: [
    'Acil jeneratör yakıt tankı dolu, aküler şarjlı, otomatik konumda',
    'Yangın söndürücüler, EEBD\'ler yerinde; kaçış yolları açık',
    'CO₂ odası kapısı kapalı, sistem normal',
  ] },
];
