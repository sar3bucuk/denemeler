# Complaint Router API

FastAPI tabanlı geri bildirim yönlendirme uygulaması. **Gerçek yapay zeka modelleri** kullanarak metin analizi yapar.

## 🤖 Yapay Zeka Özellikleri

- **Zero-shot Classification**: Metni otomatik olarak kategorilere ayırır (Teknik Hata, Şikayet, Pozitif Geri Bildirim, vb.)
- **Sentiment Analysis**: Türkçe duygu analizi yapar (Pozitif, Negatif, Nötr)
- **Akıllı Yönlendirme**: AI'ın belirlediği kategoriye göre otomatik departman yönlendirmesi
- **Güven Skoru**: Her analiz için güvenilirlik skoru gösterir

### Kullanılan AI Modelleri

- **Kategori Belirleme**: Facebook mBART ve XLM-RoBERTa tabanlı zero-shot classification modelleri
- **Duygu Analizi**: Türkçe BERT tabanlı sentiment analysis modeli

## Kurulum

### 1. Python Sürümü
Python 3.8 veya üzeri sürüm gereklidir. Sürümünüzü kontrol etmek için:
```bash
python --version
```

### 2. Sanal Ortam Oluşturma (Önerilen)

Windows için:
```bash
python -m venv venv
venv\Scripts\activate
```

Linux/Mac için:
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Bağımlılıkları Yükleme

Proje dizinine gidin:
```bash
cd Complaint_Router_API
```

Bağımlılıkları yükleyin:
```bash
pip install -r requirements.txt
```

**⚠️ Önemli Notlar:**
- İlk çalıştırmada AI modelleri internetten indirilecek (yaklaşık 1-3 GB)
- İndirme sadece ilk seferde olur, sonrasında modeller önbellekten yüklenir
- GPU varsa otomatik olarak kullanılır, yoksa CPU ile çalışır (biraz daha yavaş olabilir)

## Uygulamayı Çalıştırma

### Yöntem 1: Python ile (Önerilen)
```bash
python main.py
```

### Yöntem 2: Uvicorn ile Doğrudan
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

`--reload` parametresi geliştirme sırasında kod değişikliklerini otomatik algılar.

## API Kullanımı

Uygulama çalıştıktan sonra:
- **Ana Sayfa**: http://localhost:8000
- **API Dokümantasyonu**: http://localhost:8000/docs (Swagger UI)
- **Alternatif Dokümantasyon**: http://localhost:8000/redoc

### API Endpoint'i

**POST** `/api/v1/analyze`

Örnek istek:
```json
{
  "text": "Uygulama sürekli çöküyor, çok sinir bozucu!"
}
```

Örnek yanıt:
```json
{
  "category": "Teknik Hata",
  "route_to": "Teknik Destek",
  "sentiment": "NEGATIVE",
  "confidence": 0.92
}
```

**Yanıt Alanları:**
- `category`: AI'ın belirlediği kategori
- `route_to`: Yönlendirilecek departman
- `sentiment`: Duygu durumu (POSITIVE, NEGATIVE, NEUTRAL)
- `confidence`: AI'ın güven skoru (0-1 arası, yüksek = daha güvenilir)

### Örnek cURL İsteği

```bash
curl -X POST "http://localhost:8000/api/v1/analyze" \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"Ürünü beğendim, teşekkürler!\"}"
```

## Web Arayüzü

Modern ve kullanıcı dostu web arayüzü mevcuttur:
- Geri bildirim metni girişi
- Anlık analiz sonuçları
- Güven skoru gösterimi
- Örnek metinlerle hızlı test

Tarayıcınızda `http://localhost:8000` adresini açarak kullanabilirsiniz.

## Sorun Giderme

- **Port 8000 kullanımda**: `main.py` dosyasındaki port numarasını değiştirebilirsiniz
- **Modül bulunamadı hatası**: Sanal ortamın aktif olduğundan ve tüm bağımlılıkların yüklendiğinden emin olun
- **Import hatası**: Proje dizininden çalıştırdığınızdan emin olun
- **Model indirme hatası**: İnternet bağlantınızı kontrol edin, modeller Hugging Face'den indirilir
- **Yavaş analiz**: İlk analizler model yükleme nedeniyle yavaş olabilir, sonraki analizler hızlıdır
- **CUDA/GPU hatası**: GPU kullanımı opsiyoneldir, CPU ile de çalışır

