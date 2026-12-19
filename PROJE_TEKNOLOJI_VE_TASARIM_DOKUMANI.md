# EarthquakeCheck Frontend - Teknoloji ve Tasarım Dokümantasyonu

Bu doküman, `earthquake-check-frontend` projesinde kullanılan teknolojileri, mimari yapıyı, arayüz tasarım yaklaşımını ve geliştirme pratiklerini detaylı şekilde özetler.

## 1) Proje Özeti

EarthquakeCheck, kullanıcıdan adres/konum ve bina bilgileri alarak deprem risk değerlendirmesi sunan bir React tabanlı web uygulamasıdır. Uygulama, çok adımlı bir form deneyimi ve sonuç ekranı ile kullanıcıyı yönlendirir.

Temel kullanıcı akışı:

1. Adres yazma veya haritadan konum seçme
2. Bina bilgilerini girme (yapım yılı, kat sayısı)
3. Backend API üzerinden değerlendirme sonucu alma
4. Sonucu görselleştirilmiş metriklerle görüntüleme ve yazdırma

## 2) Kullanılan Teknolojiler

### 2.1 Çekirdek Teknolojiler

- `React 19` (`react`, `react-dom`): Bileşen tabanlı UI geliştirme.
- `JavaScript (ES6+)`: Uygulama dili.
- `Create React App / react-scripts 5`: Build, dev server, test altyapısı.

### 2.2 Yönlendirme ve Sayfa Yapısı

- `react-router-dom 6`: SPA (Single Page Application) route yönetimi.
  - Tanımlı route’lar:
    - `/` (Ana sayfa + risk formu)
    - `/nasil-calisir`
    - `/hakkimizda`
    - `/iletisim`

### 2.3 Harita ve Konum Teknolojileri

- `leaflet` + `react-leaflet`:
  - Harita render etme (`MapContainer`, `TileLayer`, `Marker`)
  - Kullanıcının haritaya tıklayarak konum seçebilmesi
  - OpenStreetMap tile kaynağı kullanımı
- `navigator.geolocation`:
  - Kullanıcı izin verirse başlangıçta mevcut konumu merkeze alma

### 2.4 Animasyon ve Etkileşim

- Ek animasyon kütüphanesi yok; CSS, SVG ve canvas kullanılır.
- `src/motion/street.js`: binaların salınım modeli. Kat başına yaklaşık 0,1 saniyelik periyotla iki titreşim modu hesaplanır, genlik görünür olsun diye abartılır. Sismograf aynı veriyi çizer.
- Deprem haritası son kayıtları zaman sırasıyla oynatır; zaman çubuğu elle kaydırılabilir.
- Yönetmelik bölümünde kaydırmayla ilerleyen röntgen şeridi kolon ve etriyeleri gösterir (temsili çizim).
- `prefers-reduced-motion` açıkken kendiliğinden oynayan animasyonlar kapanır, sarsıntı yalnızca sismograf çizgisi olarak gösterilir.

### 2.5 API İletişimi

- Tarayıcı `fetch` API’si ile backend entegrasyonu
- Geliştirme API tabanı:
  - `http://localhost:8082/api`
- Kullanılan endpoint’ler:
  - `POST /geolocation/coordinates` (adres -> koordinat)
  - `POST /building/evaluate` (risk değerlendirmesi)

### 2.6 Stil ve UI Katmanı

- `src/index.css`: renk, yazı ve boşluk değişkenleri, temel öğeler
- `src/App.css`: bölüm ve bileşen stilleri (kırılımlar: `1000`, `760`, `480`)
- `src/components/PrintReport.css`: A4 rapor stilleri
- Yazı tipleri: Sofia Sans ve Sofia Sans Extra Condensed (`@fontsource-variable`, uygulamayla birlikte sunulur)

### 2.7 Test ve Kalite

- `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`
- `App.test.js`, `setupTests.js` altyapısı mevcut
- `web-vitals` entegrasyonu (`reportWebVitals.js`)

### 2.8 PWA ve Meta

- `public/manifest.json` ile temel PWA metadata
- `public/index.html` içinde:
  - tema rengi
  - viewport
  - SEO amaçlı temel description

## 3) Mimari Yapı

### 3.1 Dosya/Bileşen Organizasyonu

- `src/App.js`: Router ve sayfa iskeleti
- `src/components/Home.js`: Ana sayfa (`Hero`, `AddressForm`, `EraStreet`, `QuakeMap`, `Faq`)
- `src/components/Building.js`: Yıl ve kat sayısına göre çizilen apartman (SVG)
- `src/components/QuakeMap.js`: Kandilli kayıtları ve Türkiye haritası
- `src/components/AddressForm.js`: Çok adımlı form ve sonuç ekranı
- `src/components/ScoreLedger.js`: Notun nereden çıktığını gösteren puan dökümü
- `src/components/HazardMap.js`, `AddressFigure.js`, `SoilFigure.js`: “Nasıl çalışır” çizimleri
- `src/components/PrintReport.js`: Yazdırılan rapor
- `src/components/Map.js`: Konum seçme haritası
- `src/data/`: Yönetmelik dönemleri, harf notları, puan tablosu, deprem tehlikesi haritası, Türkiye sınırı
- `src/Api.js`: Backend API çağrıları

### 3.2 Durum Yönetimi Yaklaşımı

Proje global state kütüphanesi (Redux, Zustand vb.) kullanmıyor. Durum yönetimi, komponent içi `useState` ve yaşam döngüsü davranışları için `useEffect` ile sağlanıyor.

Bu yaklaşım, mevcut ölçek için:

- Basit
- Okunabilir
- Hızlı geliştirme dostu

olarak değerlendirilebilir.

### 3.3 Veri Akışı

1. Kullanıcı giriş yapar (adres/koordinat + bina verisi)
2. `AddressForm` gerekli doğrulamaları yapar
3. `Api.js` üzerinden backend’e istek atılır
4. Response sonucu `evaluationResult` state’ine yazılır
5. Sonuç ekranı UI metrikleri ve önerilerle render edilir

## 4) UI/UX Tasarım Yaklaşımı

### 4.1 Tasarım Dili: Türk apartmanı

Görsel dil, kullanıcının değerlendirdiği şeyden gelir: apartman.

- Ana öğe, girilen yıl ve kat sayısına göre değişen bina çizimi. Beş yönetmelik döneminin cephesi farklıdır.
- Harf notu, adım numaraları ve düğmeler emaye kapı numarası levhası biçimindedir.
- Renkler: levha mavisi `#12429B`, fıstık yeşili `#CFE0CA`, mozaik sarısı `#F4C63D`, tente kırmızısı `#C93A22`, mürekkep `#14264F`.
- Kaçınılanlar: degrade, parıltı, cam efekti, sahte panel görselleri, her bölüme ikonlu kart, büyük harfli üst etiketler.
- Veri gelmezse örnek veri gösterilmez, durum açıkça söylenir.

### 4.2 Bilgi Mimarisi

Bilgi mimarisi 4 ana bölümde yapılandırılmıştır:

- Ana kullanım (risk analizi)
- Nasıl çalışır (eğitici içerik)
- Hakkımızda (kurumsal kimlik)
- İletişim (erişim ve form)

Bu düzen, hem ürün kullanımını hem de güven/şeffaflık ihtiyacını dengeler.

### 4.3 Etkileşim Tasarımı

- Çok adımlı ilerleme göstergesi (`Adres -> Bina Bilgileri -> Sonuç`)
- Haritadan konum seçme ve koordinat geri bildirimi
- İşlem sırasında loading göstergesi
- Başarılı/başarısız işlem mesajları
- Sonuç ekranında:
  - Harf notu (A-F)
  - Yüzde metrik
  - Renk kodlu risk seviyesi
  - Öneri metni

### 4.4 Responsive Tasarım Stratejisi

- Masaüstünde grid/flex ile geniş içerik
- Mobilde tek sütun düzeni
- Navbar’da mobil menüye düşme
- Kartların dikey hizalanması
- Form ve harita yüksekliğinin cihaz boyutuna göre optimize edilmesi

### 4.5 Görsel ve Marka Öğeleri

- Proje adı: `EarthquakeCheck`
- `public/logo.svg` ve klasik favicon/logo seti
- Tutarlı tipografi ve ikon kullanımı

## 5) Sayfa Bazlı Tasarım ve Fonksiyonellik Analizi

### 5.1 Ana Sayfa (`/`)

Sıra: giriş, değerlendirme formu, yönetmelik dönemleri, son depremler, sık sorulanlar. Girişte görünen yıl ve kat, “Binamı değerlendir”e basılınca forma taşınır.

### 5.2 Nasıl Çalışır (`/nasil-calisir`)

Dört adım, puan tablosunun tamamı ve notun göremedikleri. Tablo `src/data/scoring.js` dosyasındadır ve backend’deki `ScoringModel` ile aynı kalmalıdır. Harita, backend’in `paramPga.xlsx` tablosundan üretilmiştir.

### 5.3 Hakkımızda (`/hakkimizda`)

Geliştiricinin birinci ağızdan kısa yazısı.

### 5.4 İletişim (`/iletisim`)

Apartman girişi: form posta kutusunda, iletişim bilgileri zil panelinde.

### 5.5 İçerik kuralı

Sitedeki her teknik cümlenin kodda karşılığı olmalı. Hesaba girmeyen bir veri (zemin sınıfı, fay uzaklığı gibi) hesaplanıyormuş gibi anlatılmaz.

## 6) API ve Domain Modeli

### 6.1 Adres -> Koordinat Dönüşümü

- Input: Adres metni (FormData)
- Output: `latitude`, `longitude`

### 6.2 Risk Değerlendirmesi Gönderimi

Gönderilen payload (özet):

- `yearBuilt` (API contract canonical alanı)
- `floorCount`
- `address` (opsiyonel)
- `buildingType` (opsiyonel)
- `latitude` (opsiyonel, boşsa `null`)
- `longitude` (opsiyonel, boşsa `null`)

### 6.3 Beklenen Sonuç Alanları

UI tarafında kullanılan önemli alanlar:

- `riskClass` ya da `safetyGrade` (A-F)
- `safetyGradePercentage`
- `yearPoints`, `floorPoints`, `locationPoints` (100 ile toplamları puana eşittir)
- `peakGroundAcceleration` (g)

Adres bulunamazsa ya da konum veri dışındaysa 422 döner; form haritadan seçim ister.

## 7) Tasarım Kararlarının Güçlü Yanları

- Öğrenmesi kolay kullanıcı akışı
- Harita ve adres girişinin birlikte sunulması
- Görsel olarak anlaşılır risk metrikleri
- Mobil uyumluluk ve yazdırma desteği
- Konuya özgü, ayırt edilebilir görsel dil

## 8) Geliştirilebilir Alanlar (Teknik ve Tasarımsal)

### 8.1 Teknik

- `API_URL_DEV` için `.env` tabanlı ortam yönetimi (dev/stage/prod)
- API hata durumlarında daha detaylı kullanıcı geri bildirimi
- Form doğrulama katmanının güçlendirilmesi
- Test kapsamının kritik akışlar için artırılması

### 8.2 Tasarım/UX

- Erişilebilirlik (a11y) iyileştirmeleri:
  - klavye navigasyonu
  - ARIA etiketleri
  - kontrast kontrolleri
- Sonuç ekranında metriklerin açıklayıcı tooltip/yardım metinleri
- Sosyal medya linklerinin gerçek adreslerle doldurulması

## 9) Sonuç

Bu frontend, deprem risk değerlendirme gibi kritik bir kullanım senaryosunu sade ve etkili bir kullanıcı deneyimiyle sunan; modern React ekosistemi, harita teknolojileri ve apartman temalı özgün bir tasarım diliyle inşa edilmiş bir projedir.

Mimari sade, genişlemeye uygun ve özellikle kullanıcıyı adım adım yönlendiren form kurgusu sayesinde ürün hedefiyle uyumludur.
