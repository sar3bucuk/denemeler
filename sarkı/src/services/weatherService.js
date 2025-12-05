const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Debug: API anahtarının yüklenip yüklenmediğini kontrol et
if (import.meta.env.DEV) {
  console.log('API Key loaded:', API_KEY ? 'Evet' : 'Hayır');
  if (API_KEY) {
    console.log('API Key preview:', `${API_KEY.substring(0, 10)}...`);
  }
}

export const getWeatherByCoords = async (lat, lon) => {
  if (!API_KEY) {
    throw new Error('API anahtarı bulunamadı. Lütfen .env dosyasını kontrol edin.');
  }

  try {
    const response = await fetch(
      `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=tr`
    );
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 401) {
        console.error('API Key:', API_KEY ? `${API_KEY.substring(0, 10)}...` : 'BULUNAMADI');
        console.error('API Error Response:', errorData);
        throw new Error(`API anahtarı geçersiz veya aktif değil. Hata: ${errorData.message || 'Unauthorized'}. Lütfen OpenWeatherMap hesabınızdan API anahtarınızı kontrol edin.`);
      }
      throw new Error(errorData.message || 'Hava durumu bilgisi alınamadı');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Weather API Error:', error);
    throw error;
  }
};

export const getWeatherByCity = async (cityName) => {
  if (!API_KEY) {
    throw new Error('API anahtarı bulunamadı. Lütfen .env dosyasını kontrol edin.');
  }

  try {
    const response = await fetch(
      `${BASE_URL}/weather?q=${cityName}&appid=${API_KEY}&units=metric&lang=tr`
    );
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 401) {
        console.error('API Key:', API_KEY ? `${API_KEY.substring(0, 10)}...` : 'BULUNAMADI');
        console.error('API Error Response:', errorData);
        throw new Error(`API anahtarı geçersiz veya aktif değil. Hata: ${errorData.message || 'Unauthorized'}. Lütfen OpenWeatherMap hesabınızdan API anahtarınızı kontrol edin.`);
      }
      if (response.status === 404) {
        throw new Error('Şehir bulunamadı. Lütfen şehir adını kontrol edin.');
      }
      throw new Error(errorData.message || 'Şehir bulunamadı');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Weather API Error:', error);
    throw error;
  }
};

