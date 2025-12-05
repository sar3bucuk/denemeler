# 🎭 15 Saniyelik Sokak Videosunda Yüz Bulanıklaştırma

Bu proje, bir sokak videosundaki insanları tespit edip yüzlerini bulanıklaştırarak anonimleştirme yapan bir video işleme scriptidir.

## 🎯 Özellikler

- ✅ **YOLOv8 İnsan Tespiti**: Gelişmiş insan tespiti için YOLOv8 kullanır
- ✅ **Akıllı Yüz Bulanıklaştırma**: İnsan kutularının üst kısmını otomatik olarak yüz olarak algılayıp bulanıklaştırır
- ✅ **Özelleştirilebilir Bulanıklaştırma**: Bulanıklaştırma gücünü ayarlayabilirsiniz
- ✅ **Süre Sınırlama**: Belirli bir süre (varsayılan 15 saniye) işlem yapar
- ✅ **Hızlı İşleme**: Optimize edilmiş video işleme

## 📋 Gereksinimler

- Python 3.8+
- OpenCV
- Ultralytics YOLOv8
- NumPy

## 🚀 Kurulum

1. **Bağımlılıkları yükleyin:**
```bash
pip install -r requirements.txt
```

İlk çalıştırmada YOLOv8 modeli otomatik olarak indirilecektir.

## 📖 Kullanım

### Yöntem 1: İnteraktif Kullanım

```bash
python app.py
```

Script size video yolunu soracak ve işlemi başlatacaktır.

### Yöntem 2: Komut Satırı Argümanları

```bash
python blur_video.py video.mp4
```

**Tam komut örneği:**
```bash
python blur_video.py input_video.mp4 output_video.mp4 --blur 35 --duration 15
```

**Parametreler:**
- `input`: Giriş video dosyası yolu (zorunlu)
- `output`: Çıkış video dosyası yolu (opsiyonel, belirtilmezse otomatik oluşturulur)
- `--blur`: Bulanıklaştırma gücü (15-50, varsayılan: 25)
- `--duration`: Maksimum işlenecek süre - saniye (varsayılan: 15)

## 💡 Kullanım Örnekleri

### Temel Kullanım
```bash
python blur_video.py sokak_videosu.mp4
```

### Özel Çıkış Dosyası
```bash
python blur_video.py sokak_videosu.mp4 blurred_output.mp4
```

### Güçlü Bulanıklaştırma
```bash
python blur_video.py sokak_videosu.mp4 --blur 40
```

### 10 Saniyelik İşleme
```bash
python blur_video.py sokak_videosu.mp4 --duration 10
```

### Tam Özelleştirme
```bash
python blur_video.py input.mp4 output.mp4 --blur 35 --duration 20
```

## 🔧 Nasıl Çalışır?

1. **Video Yükleme**: Video dosyası yüklenir ve özellikleri okunur
2. **Frame İşleme**: Her frame'de YOLOv8 ile insanlar tespit edilir
3. **Yüz Bölgesi Tahmini**: Her insan kutusunun üst %35'i yüz olarak kabul edilir
4. **Bulanıklaştırma**: Yüz bölgelerine Gaussian blur uygulanır
5. **Video Oluşturma**: İşlenmiş frame'ler yeni bir video dosyasına kaydedilir

## 📊 Teknik Detaylar

- **Model**: YOLOv8n (nano) - İlk çalıştırmada otomatik indirilir
- **Yüz Bölgesi**: İnsan kutularının üst %35'i, genişliğin %80'i
- **Bulanıklaştırma**: Gaussian Blur (varsayılan kernel size: 25x25)
- **Video Formatı**: MP4 (mp4v codec)

## ⚙️ Parametre Ayarı

### Bulanıklaştırma Gücü

- **Düşük (15-20)**: Hafif bulanıklaştırma, yüz hala belirsiz olarak görülebilir
- **Orta (25-30)**: Dengeli bulanıklaştırma (önerilen)
- **Yüksek (35-50)**: Güçlü bulanıklaştırma, maksimum anonimlik

### İşleme Süresi

- Varsayılan 15 saniye, ancak istediğiniz süreyi belirtebilirsiniz
- Video daha kısaysa, tamamı işlenir

## 📝 Notlar

- İşlem süresi video uzunluğu ve çözünürlüğüne bağlıdır
- Yüksek çözünürlüklü videolar daha uzun sürebilir
- İlk çalıştırmada YOLOv8 modeli indirileceği için internet bağlantısı gerekir
- Çıkış dosyası giriş dosyasıyla aynı dizinde oluşturulur (belirtilmezse)

## 🛠️ Geliştirme

Kod yapısı modülerdir ve kolayca genişletilebilir:

- `FaceBlurrer` sınıfı: Ana işleme sınıfı
- `get_face_region()`: Yüz bölgesi tahmini
- `blur_face()`: Bulanıklaştırma işlemi
- `process_frame()`: Frame işleme
- `process_video()`: Video işleme

## 📄 Lisans

Bu proje eğitim amaçlıdır.

## 🤝 Katkıda Bulunma

Önerileriniz ve geri bildirimleriniz için issue açabilirsiniz.
