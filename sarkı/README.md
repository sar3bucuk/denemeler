# 🌍 Hava Durumuna Göre Şarkı Önerileri

Kullanıcının konumuna göre hava durumunu analiz eden ve uygun şarkılar öneren modern bir web uygulaması.

## 🚀 Özellikler

- 📍 Kullanıcının konumuna göre otomatik hava durumu analizi
- 🔍 Şehir adına göre hava durumu sorgulama
- 🎵 Hava durumuna göre özelleştirilmiş şarkı önerileri
- 🧠 **Özel AI Sistemi** - Kural tabanlı akıllı öneri algoritması (ücretsiz, API gerektirmez)
- 🎵 **Spotify API Entegrasyonu** - Gerçek şarkı verileri ve audio features analizi
- 🤖 **OpenAI GPT Desteği** - Opsiyonel AI destekli şarkı önerileri
- 🎨 Modern ve responsive tasarım
- ⚡ Hızlı ve kullanıcı dostu arayüz

## 📋 Gereksinimler

- Node.js (v16 veya üzeri)
- npm veya yarn
- OpenWeatherMap API anahtarı (zorunlu)
- Spotify API anahtarları (Spotify özelliği için - opsiyonel)
- OpenAI API anahtarı (OpenAI özelliği için - opsiyonel)

## 🛠️ Kurulum

1. Projeyi klonlayın veya indirin:
```bash
git clone <repo-url>
cd sarkı
```

2. Bağımlılıkları yükleyin:
```bash
npm install
```

3. API anahtarlarınızı alın:

   **OpenWeatherMap API:**
   - [OpenWeatherMap](https://openweathermap.org/api) sitesine gidin
   - Ücretsiz hesap oluşturun
   - API anahtarınızı kopyalayın

   **Spotify API (Gerçek şarkı verileri için - önerilen):**
   - [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) sitesine gidin
   - Spotify hesabınızla giriş yapın (ücretsiz)
   - "Create App" butonuna tıklayın
   - App Name ve App Description girin, "Web API" seçin
   - "Create" butonuna tıklayın
   - App sayfasında **Client ID** ve **Client Secret** değerlerini kopyalayın
   - ⚠️ Güvenlik: Bu anahtarları kimseyle paylaşmayın!

   **OpenAI API (AI özelliği için - opsiyonel):**
   - [OpenAI Platform](https://platform.openai.com/) sitesine gidin
   - Hesap oluşturun veya giriş yapın
   - API Keys bölümünden yeni bir API anahtarı oluşturun
   - API anahtarınızı kopyalayın (⚠️ Güvenlik: Anahtarı kimseyle paylaşmayın!)

4. `.env` dosyası oluşturun:
```bash
VITE_OPENWEATHER_API_KEY=your_openweather_api_key_here
VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id_here
VITE_SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

   **Not:** 
   - OpenWeatherMap API anahtarı zorunludur
   - Spotify API anahtarları önerilir (gerçek şarkı verileri için)
   - OpenAI API anahtarı opsiyoneldir
   - Hiçbir API anahtarı eklemezseniz, özel AI sistemi kullanılır (ücretsiz)

5. Geliştirme sunucusunu başlatın:
```bash
npm run dev
```

6. Tarayıcınızda `http://localhost:5173` adresine gidin

## 🎯 Kullanım

1. **AI ile Şarkı Önerisi** checkbox'ını açın/kapatın (AI özelliğini kullanmak için)
2. **Konumumu Kullan** butonuna tıklayarak tarayıcınızın konum iznini verin
3. Veya şehir adı girerek manuel olarak hava durumunu sorgulayın
4. Hava durumuna göre önerilen şarkıları görüntüleyin
   - AI modu açıksa: Her şarkı için neden önerildiğini gösteren açıklamalar
   - Statik mod: Önceden tanımlanmış şarkı listesi

## 🎵 Şarkı Önerileri

Uygulama üç farklı modda çalışır:

### 🎵 Spotify API Modu (En İyi Deneyim)
Gerçek Spotify şarkı verilerini kullanarak hava durumuna göre öneriler:
- **Gerçek şarkılar**: Spotify'dan canlı şarkı verileri
- **Audio Features Analizi**: Enerji, dans edilebilirlik, pozitiflik gibi özellikler
- **Akıllı Skorlama**: Hava durumuna en uygun şarkıları seçer
- **Spotify Entegrasyonu**: Şarkıları Spotify'da dinleyebilir, önizleme yapabilirsiniz
- **Albüm Kapakları**: Görsel şarkı kartları
- **8 farklı şarkı**: Her sorgulamada farklı öneriler

### 🧠 Özel AI Modu (Varsayılan - Ücretsiz)
Kural tabanlı akıllı öneri sistemi:
- **API gerektirmez**: Tamamen ücretsiz
- **Hava durumu analizi**: Sıcaklık, nem, rüzgar, basınç analizi
- **Skorlama sistemi**: En uygun şarkıları seçer
- **Özel açıklamalar**: Her şarkı için hava durumuna özel neden
- **Genişletilebilir**: Şarkı veritabanını kolayca genişletebilirsiniz

### 🤖 OpenAI Modu (Opsiyonel)
OpenAI GPT-3.5 kullanarak dinamik şarkı önerileri:
- Her hava durumu için özelleştirilmiş 8 şarkı
- Şarkı önerilerinin nedenleri açıklanır
- Çeşitli müzik türlerinden öneriler

### 📋 Statik Mod
Önceden tanımlanmış şarkı listesi:
- ☀️ **Güneşli ve Sıcak**: Neşeli ve enerjik şarkılar
- 🌧️ **Yağmurlu**: Huzurlu ve duygusal şarkılar
- ❄️ **Karlı**: Festival ve nostaljik şarkılar
- ☁️ **Bulutlu**: Huzurlu ve düşünceli şarkılar
- 🌫️ **Sisli**: Atmosferik ve ambient şarkılar
- ⛈️ **Fırtınalı**: Güçlü ve epik şarkılar
- 🌡️ **Sıcaklık bazlı**: Sıcaklığa göre özelleştirilmiş öneriler

## 🏗️ Proje Yapısı

```
sarkı/
├── src/
│   ├── components/
│   │   └── WeatherMusicRecommender.jsx
│   ├── services/
│   │   ├── weatherService.js
│   │   ├── musicService.js
│   │   └── aiMusicService.js
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🛠️ Teknolojiler

- **React 18** - UI kütüphanesi
- **Vite** - Build tool ve dev server
- **OpenWeatherMap API** - Hava durumu verileri
- **Spotify Web API** - Gerçek şarkı verileri ve audio features
- **Özel AI Algoritması** - Kural tabanlı akıllı öneri sistemi
- **OpenAI GPT-3.5 Turbo** - Opsiyonel AI destekli şarkı önerileri
- **CSS3** - Modern ve responsive tasarım

## 📝 Lisans

Bu proje eğitim amaçlı oluşturulmuştur.

## 🤝 Katkıda Bulunma

Önerileriniz ve katkılarınız için pull request gönderebilirsiniz!

