# 00 – Genel Bakış: Makine Dairesi Bilgi Haritası

Bu klasör, yapacağımız 3D eğitim sitesinin **içerik kaynağıdır**. Her başlık sitede tıklanabilir bir parça veya sistem olacak.

> **Doğrulama işaretleri (tüm dosyalarda)**: ✔ = kaynakla teyit edildi · ~ = tipik/yaklaşık değer, motora/gemiye/üreticiye göre değişir. İşaretsiz satırlar genel kabul görmüş tanım ve açıklamalardır (bir parçanın ne olduğu, nasıl çalıştığı). **Kesin sayısal değerler her zaman geminin kendi kitaplarındadır** (motor Instruction Manual, Project Guide, klas kuralları, şirket SMS prosedürleri). Kaynak listesi: `KAYNAKLAR.md`.

| Dosya | İçerik |
|---|---|
| `00-genel-bakis.md` | Gemi tipleri, makine dairesi yerleşimi, temel kavramlar, sözlük |
| `01-ana-makine-2-zamanli.md` | Düşük devirli 2 zamanlı kroshed ana makine – tüm parçalar |
| `02-4-zamanli-orta-devir-jenerator.md` | Orta/yüksek devirli 4 zamanlı motorlar, jeneratör setleri |
| `03-yardimci-sistemler.md` | Yakıt, yağ, soğutma, hava, buhar, separatör, FWG, OWS, elektrik, şaft, emisyon vb. |
| `04-yat-tekne-motorlari.md` | Dıştan takma, içten takma, benzin/dizel, 2T/4T, turbo/atmosferik, sürüş sistemleri |
| `05-site-plani-ve-sorular.md` | Sitenin yapısı, 3D yaklaşımı, sana sormak istediklerim |

---

## 1. Ticari gemi tipleri ve tipik makine düzeni

| Gemi tipi | Tipik ana tahrik | Not |
|---|---|---|
| Dökme yük (Bulk carrier) | 1× düşük devirli 2 zamanlı dizel, sabit kanatlı pervane (FPP) | En yaygın, en "klasik" makine dairesi |
| Tanker (ham petrol/ürün/kimyasal) | 1× 2 zamanlı + kargo pompaları (buhar türbinli veya elektrikli/deepwell) | Büyük kazan, inert gaz sistemi (IGS) |
| Konteyner gemisi | 1× çok büyük 2 zamanlı (10–12 silindir, 50–80 MW) | Şaft jeneratörü, bazen WHR (atık ısı geri kazanım) |
| LNG taşıyıcı | 2× 2 zamanlı çift yakıtlı (ME-GI / X-DF) veya DFDE (çift yakıtlı dizel-elektrik), eskiler buhar türbini | Boil-off gas (BOG) yönetimi, reliquefaction |
| LPG taşıyıcı | 2 zamanlı (ME-LGIP olabilir) | Kargo kompresörleri |
| Ro-Ro / Araba taşıyıcı (PCTC) | 2 zamanlı veya 2× 4 zamanlı + dişli kutusu + CPP | Yeni gemilerde amonyak/metanol hazırlıklı |
| Yolcu / Kruvaziyer | Dizel-elektrik: 4–6× orta devirli 4 zamanlı jeneratör + elektrik motoru / Azipod | Güç yönetim sistemi (PMS) kritik |
| Römorkör / Offshore (PSV, AHTS) | 2× orta/yüksek devirli 4 zamanlı + azimut (Z-drive) veya CPP | Dinamik konumlandırma (DP) |
| Feribot | 2–4× orta devirli 4 zamanlı + redüktör + CPP | |
| Balıkçı gemisi | 4 zamanlı orta/yüksek devir + redüktör | Soğutma (RSW) sistemi |

## 2. Makine dairesi yerleşimi (tipik 2 zamanlı ana makineli gemi)

Makine dairesi genelde **kıçta** ve dikey olarak katlara (platformlara) ayrılır:

1. **Tank top / Alt platform (döşek)** – Ana makinenin oturduğu yatak (bedplate), sintine kuyuları, sintine/balast/yangın pompaları, deniz suyu pompaları, deniz sandıkları (sea chest), stern tüp, ara şaft, şaft yatakları, OWS, kirli yağ (sludge) pompası.
2. **Alt platform (lower platform)** – Separatörler (purifier odası), yağ ve yakıt besleme modülleri, soğutucular (LT/HT, yağ soğutucu), FWG, ısı eşanjörleri, filtreler.
3. **Orta platform (middle platform)** – Jeneratörler (genset), hava kompresörleri, ana/yardımcı hava tüpleri, atölye, store, Kontrol odası (ECR – Engine Control Room) genelde burada.
4. **Üst platform (upper platform)** – Ana makinenin silindir kapakları ve egzoz manifoldu, turboşarjlar, kreyn (overhead crane), servis/çökeltme tankları (settling/service tank), kazan (yardımcı kazan), ekonomizör girişi.
5. **Baca (funnel / casing)** – Egzoz boruları, egzoz gazı kazanı (economizer), susturucular, scrubber (varsa), acil jeneratör dairesi (genelde ayrı, ana güverte üstünde).
6. **Ayrı bölmeler** – Dümen makinesi dairesi (steering gear room, en kıçta), CO₂ odası, acil yangın pompası, incinerator (yakma fırını), arıtma (sewage) tesisi, BWTS (balast suyu arıtma).

## 3. Temel kavramlar (sitede "Bilgi" kartları olacak)

- **2 zamanlı çevrim**: Krank milinin 1 turunda (360°) bir güç zamanı. Büyük gemi motorlarında **uniflow (tek yönlü) süpürme**: hava silindir gömleği altındaki süpürme portlarından girer, egzoz kapaktaki tek egzoz valfinden çıkar.
- **4 zamanlı çevrim**: Emme – sıkıştırma – yanma/genişleme – egzoz; 2 tur (720°) bir güç zamanı. Emme ve egzoz valfleri kapakta.
- **Kroshed (crosshead) motor**: Piston kolu (piston rod) + kroshed + biyel (connecting rod). Pistonun yanal kuvveti gömleğe değil, kroshed kızaklarına (guide) aktarılır. Silindir bölümü ile karter **stuffing box** ile ayrılır → karter yağı yanma artıklarıyla kirlenmez.
- **Trunk piston motor**: Biyel doğrudan pistona piston pimi ile bağlı (4 zamanlılar, yat motorları, otomobil motorları).
- **Devir sınıfları**: Düşük devir < 300 rpm (2 zamanlı ana makineler 60–130 rpm), orta devir 300–1000 rpm, yüksek devir > 1000 rpm.
- **Doğrudan bağlı (direct drive)**: Düşük devirli motor pervaneye redüktörsüz bağlı; ters yöne dönmek için motor durdurulup ters yönde yeniden çalıştırılır (reversible engine).
- **Yakıtlar**: HFO (ağır yakıt, ~380 cSt), VLSFO (çok düşük kükürtlü %0,5), ULSFO/MGO/MDO (dizel), LNG, metanol, LPG, etan, amonyak (2026'da ilk ticari amonyaklı 2 zamanlı motorlar servise giriyor), biyoyakıt/HVO.
- **Emisyon kuralları**: MARPOL Ek VI – Kükürt %0,5 küresel (2020) ✔, SOx-ECA'larda **%0,10** (2015'ten beri) ✔. ECA'lar: Kuzey Amerika, ABD Karayipleri, Baltık, Kuzey Denizi (NOx+SOx) ✔; **Akdeniz SOx-ECA 1 Mayıs 2025'ten itibaren** ✔; Kuzeydoğu Atlantik, Norveç Denizi, Kanada Arktik yeni onaylandı (yürürlük tarihleri 2026–2028, IMO metninden teyit edilmeli) ~. NOx **Tier III** yalnız NOx-ECA'larda, 1 Ocak 2016 ve sonrası inşa gemilerde 130 kW üstü motorlara ✔ (→ SCR veya EGR); dışarıda Tier II. EEXI/CII karbon yoğunluğu kuralları.
- **Önemli üreticiler**: Everllence (eski adı MAN Energy Solutions – MAN B&W motorları), WinGD (eski Wärtsilä-Sulzer 2 zamanlı), Mitsubishi/J-ENG (UE motorları), Wärtsilä, Caterpillar/MaK, Hyundai HiMSEN, Yanmar, Daihatsu, Bergen, Cummins, MTU (Rolls-Royce), Volvo Penta, Scania, MAN (yüksek devir), Yamaha, Mercury, Suzuki, Honda, Evinrude (üretim bitti), Tohatsu.

## 4. Sözlük (İngilizce – Türkçe, gemide kullanılan terimler)

| İngilizce | Türkçe / gemideki kullanım |
|---|---|
| Main Engine (M/E) | Ana makine |
| Auxiliary Engine / Generator (A/E, D/G) | Yardımcı makine / jeneratör |
| Bedplate | Yatak / temel plakası |
| A-frame / Column | A-çerçeve / kolon |
| Cylinder frame / block | Silindir bloğu |
| Cylinder liner | Silindir gömleği |
| Cylinder cover / head | Silindir kapağı |
| Piston crown / skirt | Piston tepesi / eteği |
| Piston rod | Piston kolu |
| Crosshead | Kroshed |
| Connecting rod | Biyel kolu |
| Crankshaft | Krank mili |
| Main bearing | Ana yatak |
| Crankpin bearing / Bottom end | Krank muylu yatağı / biyel alt yatağı |
| Thrust bearing | Baskı (itme) yatağı |
| Tie rod | Bağlantı (gergi) cıvatası |
| Stuffing box | Salmastra kutusu |
| Scavenge air | Süpürme havası |
| Turbocharger (T/C) | Turboşarj |
| Air cooler | Hava soğutucu (intercooler) |
| Fuel injection pump | Yakıt enjeksiyon pompası |
| Fuel valve / Injector | Yakıt valfi / enjektör |
| Exhaust valve | Egzoz valfi |
| Governor | Regülatör (devir ayarlayıcı) |
| Camshaft | Kam mili |
| Purifier / Separator | Separatör (seperatör) |
| Fresh Water Generator (FWG) | Tatlı su üretici / evaporatör |
| Oily Water Separator (OWS) | Yağlı su separatörü (sintine ayırıcı) |
| Sea chest | Deniz sandığı |
| Stern tube | Kıç tüp |
| Steering gear | Dümen makinesi |
| Boiler / Economizer | Kazan / ekonomizör (egzoz kazanı) |
| ECR | Makine kontrol odası |
| UMS | İnsansız makine dairesi |
| PMS | Güç yönetim sistemi |
| MSB / ESB | Ana pano / Acil pano |
