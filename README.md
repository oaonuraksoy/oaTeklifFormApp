# OA Teklif - Elektron Tabanlı Teklif Verme Programı

Modern ve kullanıcı dostu bir teklif oluşturma uygulaması. Electron framework kullanılarak geliştirilmiştir.

## Özellikler

### 🏢 Şirket Ayarları
- Şirket bilgileri (ad, adres, telefon, e-posta, web sitesi, vergi numarası)
- Logo yükleme ve önizleme
- KDV oranı ayarlama
- Para birimi seçimi
- Teklif geçerlilik süresi belirleme

### 📋 Teklif Oluşturma
- Müşteri firma bilgileri girişi
- Dinamik ürün listesi oluşturma
- Sıra numarası, ürün adı, birim, adet, birim fiyat alanları
- Otomatik toplam hesaplama
- KDV hesaplama
- Gerçek zamanlı güncelleme

### 📄 PDF Oluşturma
- Profesyonel PDF formatında teklif
- Şirket logosu entegrasyonu
- Düzenli tablo formatında ürün listesi
- Otomatik toplam hesaplamaları
- Tarih ve geçerlilik bilgileri

## Kurulum

### Gereksinimler
- Node.js (v14 veya üzeri)
- npm

### Adımlar
1. Projeyi klonlayın veya indirin
2. Proje dizinine gidin
3. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

## Kullanım

### Uygulamayı Başlatma
```bash
npm start
```

### Geliştirme Modu
```bash
npm run dev
```

### Uygulama Oluşturma
```bash
npm run build
```

## Kullanım Kılavuzu

### İlk Kurulum
1. Uygulamayı başlatın
2. "Ayarlar" butonuna tıklayın
3. Şirket bilgilerinizi girin
4. Logo dosyanızı seçin (opsiyonel)
5. KDV oranı ve para birimi ayarlarını yapın
6. "Kaydet" butonuna tıklayın

### Teklif Oluşturma
1. Müşteri firma adını girin
2. "Ürün Ekle" butonu ile ürünleri ekleyin
3. Her ürün için:
   - Ürün adını girin
   - Birim seçin (adet, kg, m², vb.)
   - Adet miktarını girin
   - Birim fiyatını girin
4. Toplam tutarlar otomatik hesaplanacaktır
5. "PDF Oluştur" butonuna tıklayarak teklifi kaydedin

## Dosya Yapısı

```
oaTeklif/
├── main.js              # Ana Electron süreci
├── index.html           # Ana pencere HTML
├── settings.html        # Ayarlar penceresi HTML
├── renderer.js          # Ana pencere JavaScript
├── settings.js          # Ayarlar penceresi JavaScript
├── styles.css           # CSS stilleri
├── package.json         # Proje konfigürasyonu
└── README.md           # Bu dosya
```

## Teknik Detaylar

### Kullanılan Teknolojiler
- **Electron**: Masaüstü uygulama framework'ü
- **jsPDF**: PDF oluşturma kütüphanesi
- **jsPDF-AutoTable**: PDF tablo oluşturma eklentisi
- **Vanilla JavaScript**: Frontend işlevsellik
- **CSS3**: Modern ve responsive tasarım

### Özellikler
- **Cross-platform**: Windows, macOS, Linux desteği
- **Responsive**: Farklı ekran boyutlarına uyum
- **Modern UI**: Gradient renkler ve animasyonlar
- **Data Persistence**: Ayarlar JSON dosyasında saklanır
- **File System Integration**: Logo ve PDF dosya yönetimi

## Lisans

Bu proje ISC lisansı altında lisanslanmıştır.

## Destek

Herhangi bir sorun veya öneri için lütfen issue açın.

---

**OA Teklif** - Profesyonel teklif oluşturma çözümü


---

## 👨‍💻 Mimari & Geliştirici / Architected by Onur Aksoy

Bu proje **Onur Aksoy** (*Kıdemli Yazılım Mimarı & Yapay Zeka Yerel Geliştirici — a.k.a. Hackonomist*) tarafından tasarlanmış ve geliştirilmiştir.

- 🌐 **Resmi Web Sitesi & Mimari Vaka Analizleri:** [https://onuraksoy.com.tr](https://onuraksoy.com.tr)
- 🇬🇧 **English Portfolio & Architecture Case Studies:** [https://onuraksoy.com.tr/en/](https://onuraksoy.com.tr/en/)
- 💼 **LinkedIn:** [linkedin.com/in/oaonuraksoy](https://linkedin.com/in/oaonuraksoy) • **GitHub:** [@oaonuraksoy](https://github.com/oaonuraksoy)
