// Spotify servisini import et
import { getWeatherBasedSpotifyTracks, formatSpotifyRecommendations } from './spotifyService';

// Şarkı önerileri al (Sadece Spotify)
export const getAIMusicRecommendations = async (weatherData, useSpotify = true) => {
  // Spotify kullanılıyorsa
  if (useSpotify) {
    console.log('🎵 Spotify modu aktif, gerçek şarkılar aranıyor...');
    try {
      const spotifyTracks = await getWeatherBasedSpotifyTracks(weatherData, 25);
      const formattedTracks = formatSpotifyRecommendations(spotifyTracks);
      console.log('✅ Spotify önerileri başarıyla alındı, toplam:', formattedTracks.length, 'şarkı');
      return formattedTracks;
    } catch (error) {
      console.error('❌ Spotify önerileri alınamadı!');
      console.error('Hata detayı:', error);
      console.error('Hata mesajı:', error.message);
      throw error; // Hata durumunda boş array döndür
    }
  } else {
    // Spotify kullanılmıyorsa boş array döndür
    console.warn('⚠️ Spotify kullanılmıyor, öneri yok');
    return [];
  }
};

