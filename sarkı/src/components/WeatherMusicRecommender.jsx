import { useState } from 'react'
import { getWeatherByCoords, getWeatherByCity } from '../services/weatherService'
import { getAIMusicRecommendations } from '../services/musicService'
import './WeatherMusicRecommender.css'

const WeatherMusicRecommender = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [weather, setWeather] = useState(null)
  const [musicRecommendations, setMusicRecommendations] = useState([])
  const [cityInput, setCityInput] = useState('')
  const [useSpotify, setUseSpotify] = useState(true) // Spotify API (varsayılan)
  const [aiLoading, setAiLoading] = useState(false)

  // Kullanıcının konumunu al
  const getLocation = () => {
    if (!navigator.geolocation) {
      setError('Tarayıcınız konum servisini desteklemiyor')
      return
    }

    setLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          const weatherData = await getWeatherByCoords(latitude, longitude)
          setWeather(weatherData)
          
          // Spotify veya özel AI önerileri al
          setAiLoading(true)
          console.log('🎵 Şarkı önerileri alınıyor...')
          try {
            const recommendations = await getAIMusicRecommendations(weatherData, useSpotify)
            console.log('✅ Öneriler başarıyla alındı:', recommendations)
            setMusicRecommendations(recommendations)
            setError(null) // Başarılı olursa hata mesajını temizle
          } catch (err) {
            console.error('❌ Öneriler alınamadı:', err.message)
            console.error('Hata detayı:', err)
            setError(`Şarkı önerileri alınamadı: ${err.message}`)
            setMusicRecommendations([])
          } finally {
            setAiLoading(false)
          }
        } catch (err) {
          setError(err.message || 'Hava durumu bilgisi alınamadı')
        } finally {
          setLoading(false)
        }
      },
      (err) => {
        setError('Konum izni verilmedi veya konum alınamadı')
        setLoading(false)
      }
    )
  }

  // Şehir adına göre hava durumu al
  const getWeatherByCityName = async () => {
    if (!cityInput.trim()) {
      setError('Lütfen bir şehir adı girin')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const weatherData = await getWeatherByCity(cityInput.trim())
      setWeather(weatherData)
      
      // Spotify veya özel AI önerileri al
      setAiLoading(true)
      console.log('🎵 Şarkı önerileri alınıyor...')
      try {
        const recommendations = await getAIMusicRecommendations(weatherData, useSpotify)
        console.log('✅ Öneriler başarıyla alındı:', recommendations)
        setMusicRecommendations(recommendations)
        setError(null) // Başarılı olursa hata mesajını temizle
      } catch (err) {
        console.error('❌ Öneriler alınamadı:', err.message)
        console.error('Hata detayı:', err)
        setError(`Şarkı önerileri alınamadı: ${err.message}`)
        setMusicRecommendations([])
      } finally {
        setAiLoading(false)
      }
    } catch (err) {
      setError(err.message || 'Şehir bulunamadı veya hava durumu alınamadı')
    } finally {
      setLoading(false)
    }
  }

  // Hava durumu ikonunu al
  const getWeatherIcon = (main) => {
    const icons = {
      'clear': '☀️',
      'clouds': '☁️',
      'rain': '🌧️',
      'drizzle': '🌦️',
      'thunderstorm': '⛈️',
      'snow': '❄️',
      'mist': '🌫️',
      'fog': '🌫️',
    }
    return icons[main.toLowerCase()] || '🌤️'
  }

  return (
    <div className="weather-music-container">
      <div className="header">
        <h1>🌍 Hava Durumuna Göre Şarkı Önerileri</h1>
        <p>Konumunuza göre hava durumunu analiz edip size uygun şarkılar öneriyoruz</p>
      </div>

      <div className="controls">
        <div className="ai-toggle">
          <label>
            <input
              type="checkbox"
              checked={useSpotify}
              onChange={(e) => setUseSpotify(e.target.checked)}
              disabled={loading || aiLoading}
            />
            <span>🎵 Spotify API ile Şarkı Önerisi</span>
          </label>
        </div>
        
        <button 
          className="btn btn-primary" 
          onClick={getLocation}
          disabled={loading || aiLoading}
        >
          {loading ? 'Yükleniyor...' : aiLoading ? 'AI Önerileri Hazırlanıyor...' : '📍 Konumumu Kullan'}
        </button>

        <div className="city-search">
          <input
            type="text"
            placeholder="Şehir adı girin (örn: İstanbul, Ankara)"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && getWeatherByCityName()}
            disabled={loading}
          />
          <button 
            className="btn btn-secondary" 
            onClick={getWeatherByCityName}
            disabled={loading || aiLoading}
          >
            {aiLoading ? '⏳' : '🔍'} {aiLoading ? 'AI Düşünüyor...' : 'Ara'}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message" style={{ 
          background: '#fee', 
          color: '#c33', 
          padding: '20px', 
          borderRadius: '10px', 
          marginBottom: '20px', 
          borderLeft: '4px solid #c33',
          fontSize: '1rem',
          fontWeight: '600'
        }}>
          ⚠️ {error}
          {error.includes('API anahtarı') && (
            <div style={{ marginTop: '10px', fontSize: '0.9rem', fontWeight: '400' }}>
              💡 İpucu: Dev server'ı yeniden başlatmayı deneyin (Ctrl+C sonra npm run dev)
            </div>
          )}
        </div>
      )}

      {weather && (
        <div className="weather-info">
          <div className="weather-card">
            <div className="weather-icon">
              {getWeatherIcon(weather.weather[0].main)}
            </div>
            <div className="weather-details">
              <h2>{weather.name}, {weather.sys.country}</h2>
              <p className="temperature">{Math.round(weather.main.temp)}°C</p>
              <p className="description">
                {weather.weather[0].description.charAt(0).toUpperCase() + 
                 weather.weather[0].description.slice(1)}
              </p>
              <div className="weather-stats">
                <span>Hissedilen: {Math.round(weather.main.feels_like)}°C</span>
                <span>Nem: {weather.main.humidity}%</span>
                <span>Rüzgar: {weather.wind.speed} m/s</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {musicRecommendations.length > 0 && (
        <div className="music-recommendations">
          <h2>
            {useSpotify 
              ? '🎵 Spotify ile Önerilen Şarkılar' 
              : '🧠 Özel AI ile Önerilen Şarkılar'}
          </h2>
          <div className="recommendations-grid">
            {musicRecommendations.map((song, index) => (
              <div key={index} className="song-card">
                {song.albumImage && (
                  <img 
                    src={song.albumImage} 
                    alt={`${song.title} - ${song.artist}`} 
                    style={{ 
                      width: '60px', 
                      height: '60px', 
                      borderRadius: '8px', 
                      objectFit: 'cover',
                      marginRight: '15px'
                    }} 
                  />
                )}
                <div className="song-number">{index + 1}</div>
                <div className="song-info">
                  <h3>{song.title}</h3>
                  <p className="artist">{song.artist}</p>
                  <span className="mood">{song.mood}</span>
                  {song.reason && (
                    <p className="reason">💭 {song.reason}</p>
                  )}
                  {song.spotifyUrl && (
                    <a 
                      href={song.spotifyUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-block',
                        marginTop: '10px',
                        padding: '6px 12px',
                        background: '#1DB954',
                        color: 'white',
                        borderRadius: '20px',
                        textDecoration: 'none',
                        fontSize: '0.85rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#1ed760'}
                      onMouseLeave={(e) => e.target.style.background = '#1DB954'}
                    >
                      🎵 Spotify'da Dinle
                    </a>
                  )}
                  {song.previewUrl && (
                    <audio 
                      controls 
                      style={{ width: '100%', marginTop: '8px', height: '32px' }}
                      preload="none"
                    >
                      <source src={song.previewUrl} type="audio/mpeg" />
                      Tarayıcınız audio elementini desteklemiyor.
                    </audio>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!weather && !loading && !error && (
        <div className="welcome-message">
          <p>👆 Yukarıdaki butonlardan birini kullanarak başlayın!</p>
        </div>
      )}
    </div>
  )
}

export default WeatherMusicRecommender

