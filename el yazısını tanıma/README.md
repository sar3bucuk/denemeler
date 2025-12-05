# 🔢 MNIST El Yazısı Sayı Tanıma Projesi

PyTorch kullanarak MNIST el yazısı rakamları tanıyan bir derin öğrenme projesi. Basit bir web arayüzü ile interaktif olarak rakam çizip tahmin yapabilirsiniz.

## 📋 İçindekiler

- [Özellikler](#özellikler)
- [Gereksinimler](#gereksinimler)
- [Kurulum](#kurulum)
- [Kullanım](#kullanım)
- [Proje Yapısı](#proje-yapısı)

## ✨ Özellikler

- ✅ PyTorch ile derin öğrenme modeli
- ✅ MNIST veri seti ile otomatik eğitim
- ✅ Flask ile web arayüzü
- ✅ Canvas üzerinde çizim
- ✅ Gerçek zamanlı tahmin
- ✅ Detaylı olasılık dağılımı
- ✅ Mobil uyumlu (touch desteği)

## 📦 Gereksinimler

- Python 3.8+
- pip

## 🚀 Kurulum

### 1. Gereksinimleri Yükleyin

```bash
pip install -r requirements.txt
```

Bu komut şunları yükleyecek:
- PyTorch (GPU desteği ile)
- Flask (Web framework)
- Pillow (Görüntü işleme)
- NumPy (Sayısal hesaplamalar)
- Matplotlib (Grafik görselleştirme)

### 2. Modeli Eğitin

```bash
python train_model.py
```

Bu komut:
- MNIST veri setini indirir (yaklaşık 60MB)
- 5 epoch boyunca modeli eğitir
- Modeli `mnist_model.pth` olarak kaydeder
- Eğitim grafiklerini `training_results.png` olarak kaydeder

**Not:** İlk çalıştırmada veri setini indireceği için biraz zaman alabilir. GPU varsa otomatik olarak kullanılır.

## 💻 Kullanım

### Web Uygulaması (Önerilen)

1. Web sunucusunu başlatın:

```bash
python app.py
```

2. Tarayıcınızda şu adresi açın:
```
http://localhost:5000
```

3. Tuval üzerinde bir rakam çizin ve "Tahmin Et" butonuna tıklayın!

### Komut Satırı ile Tahmin

Eğer bir görüntü dosyanız varsa:

```bash
python predict.py your_image.png
```

## 📁 Proje Yapısı

```
.
├── train_model.py          # Model eğitim scripti
├── predict.py              # Komut satırı tahmin scripti
├── app.py                  # Flask web uygulaması
├── requirements.txt        # Python bağımlılıkları
├── README.md              # Bu dosya
├── templates/
│   └── index.html         # Web arayüzü
├── data/                  # MNIST veri seti (otomatik indirilir)
├── mnist_model.pth        # Eğitilmiş model (eğitimden sonra)
└── training_results.png   # Eğitim grafikleri (eğitimden sonra)
```

## 🎯 Model Yapısı

Model basit bir feedforward sinir ağıdır:

- **Giriş:** 28x28 piksel (784 değer)
- **Gizli Katman 1:** 128 nöron (ReLU aktivasyonu)
- **Gizli Katman 2:** 64 nöron (ReLU aktivasyonu)
- **Çıkış:** 10 nöron (0-9 rakamlar için)

## 📊 Beklenen Performans

5 epoch eğitim sonrası:
- **Test Doğruluğu:** ~97-98%
- **Eğitim Süresi:** CPU'da ~10-15 dakika, GPU'da ~2-3 dakika

## 🛠️ Gelişmiş Kullanım

### Eğitim Parametrelerini Değiştirme

`train_model.py` dosyasında aşağıdaki parametreleri değiştirebilirsiniz:

```python
epochs = 5              # Epoch sayısını artırın
batch_size = 64        # Batch boyutu
lr = 0.001             # Öğrenme oranı
```

### Model Mimarisi Değiştirme

`NeuralNetwork` sınıfını düzenleyerek daha karmaşık modeller deneyebilirsiniz:

```python
self.fc1 = nn.Linear(784, 256)  # Daha fazla nöron
self.dropout = nn.Dropout(0.2)  # Dropout ekle
```

## 🐛 Sorun Giderme

### CUDA/GPU Sorunları

GPU kullanmak istemiyorsanız, CPU kullanılacaktır. Herhangi bir sorun yok!

### "Model bulunamadı" Hatası

Önce `train_model.py` komutunu çalıştırdığınızdan emin olun.

### Port 5000 Kullanımda

`app.py` dosyasındaki port numarasını değiştirin:
```python
app.run(debug=True, host='0.0.0.0', port=5001)
```

## 📚 Kaynaklar

- [PyTorch Tutorials](https://pytorch.org/tutorials/)
- [MNIST Dataset](http://yann.lecun.com/exdb/mnist/)
- [Flask Documentation](https://flask.palletsprojects.com/)

## 📝 Lisans

Bu proje eğitim amaçlıdır ve özgürce kullanılabilir.

## 🤝 Katkıda Bulunma

Önerileriniz veya sorularınız için lütfen issue açın!

---

**İyi eğlenceler! 🎉**
