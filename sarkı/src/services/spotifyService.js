// Spotify API Servisi
const SPOTIFY_CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const SPOTIFY_CLIENT_SECRET = import.meta.env.VITE_SPOTIFY_CLIENT_SECRET;
const SPOTIFY_API_URL = 'https://api.spotify.com/v1';

// Access token saklama
let accessToken = null;
let tokenExpiry = null;

// Spotify'dan access token al
const getAccessToken = async () => {
  // Token hala geçerliyse kullan
  if (accessToken && tokenExpiry && Date.now() < tokenExpiry) {
    return accessToken;
  }

  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET) {
    throw new Error('Spotify API anahtarları bulunamadı. Lütfen .env dosyasına VITE_SPOTIFY_CLIENT_ID ve VITE_SPOTIFY_CLIENT_SECRET ekleyin.');
  }

  try {
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`)}`
      },
      body: 'grant_type=client_credentials'
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error_description || 'Spotify token alınamadı');
    }

    const data = await response.json();
    accessToken = data.access_token;
    tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // 1 dakika önce yenile
    
    console.log('✅ Spotify access token alındı');
    return accessToken;
  } catch (error) {
    console.error('❌ Spotify token hatası:', error);
    throw error;
  }
};

// API isteği yap
const spotifyRequest = async (endpoint) => {
  const token = await getAccessToken();
  
  const response = await fetch(`${SPOTIFY_API_URL}${endpoint}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Spotify API hatası: ${response.status}`);
  }

  return response.json();
};

// Hava durumuna göre şarkı özelliklerini belirle
const getWeatherBasedAudioFeatures = (weatherData) => {
  const weather = weatherData.weather[0];
  const main = weatherData.main;
  const wind = weatherData.wind;
  
  const condition = weather.main.toLowerCase();
  const temp = main.temp;
  const humidity = main.humidity;
  const windSpeed = wind.speed || 0;

  // Spotify Audio Features: energy, valence, danceability, tempo, acousticness
  let features = {
    energy: 0.5,      // 0.0 - 1.0 (enerji seviyesi)
    valence: 0.5,     // 0.0 - 1.0 (pozitiflik/neşe)
    danceability: 0.5, // 0.0 - 1.0 (dans edilebilirlik)
    tempo: 120,       // BPM
    acousticness: 0.5 // 0.0 - 1.0 (akustiklik)
  };

  // Güneşli ve sıcak
  if (condition === 'clear' && temp > 20) {
    features.energy = 0.7 + (temp - 20) / 50; // Sıcaklık arttıkça enerji artar
    features.valence = 0.7; // Neşeli
    features.danceability = 0.7;
    features.tempo = 120 + (temp - 20) * 2; // Sıcaklık arttıkça tempo artar
    features.acousticness = 0.3;
  }
  // Yağmurlu
  else if (condition === 'rain' || condition === 'drizzle') {
    features.energy = 0.3 + humidity / 200; // Nem arttıkça biraz enerji
    features.valence = 0.4; // Daha melankolik
    features.danceability = 0.4;
    features.tempo = 80 + humidity / 10;
    features.acousticness = 0.6; // Daha akustik
  }
  // Kar
  else if (condition === 'snow') {
    features.energy = 0.4;
    features.valence = 0.5;
    features.danceability = 0.5;
    features.tempo = 90;
    features.acousticness = 0.7; // Daha akustik
  }
  // Bulutlu
  else if (condition === 'clouds') {
    features.energy = 0.5;
    features.valence = 0.5;
    features.danceability = 0.5;
    features.tempo = 100;
    features.acousticness = 0.5;
  }
  // Soğuk
  else if (temp < 10) {
    features.energy = 0.5 + (10 - temp) / 20; // Soğuk havalarda enerji artabilir
    features.valence = 0.5;
    features.danceability = 0.5;
    features.tempo = 100;
    features.acousticness = 0.5;
  }
  // Ilık
  else if (temp >= 15 && temp <= 25) {
    features.energy = 0.6;
    features.valence = 0.7; // Neşeli
    features.danceability = 0.6;
    features.tempo = 110;
    features.acousticness = 0.4;
  }
  // Fırtınalı
  else if (condition === 'thunderstorm') {
    features.energy = 0.8 + windSpeed / 20; // Rüzgar arttıkça enerji
    features.valence = 0.4;
    features.danceability = 0.6;
    features.tempo = 130 + windSpeed * 2;
    features.acousticness = 0.3;
  }

  // Değerleri sınırla
  features.energy = Math.min(1.0, Math.max(0.0, features.energy));
  features.valence = Math.min(1.0, Math.max(0.0, features.valence));
  features.danceability = Math.min(1.0, Math.max(0.0, features.danceability));
  features.tempo = Math.min(200, Math.max(60, features.tempo));
  features.acousticness = Math.min(1.0, Math.max(0.0, features.acousticness));

  return features;
};

// Hava durumuna göre arama terimleri oluştur (Türkçe ve diğer diller dahil)
const getSearchTerms = (weatherData) => {
  const weather = weatherData.weather[0];
  const main = weatherData.main;
  const condition = weather.main.toLowerCase();
  const temp = main.temp;

  // Şarkı sözlerine göre arama terimleri - Her dil için hava durumuna uygun şarkı sözü içeren şarkılar
  const terms = {
    sunny_hot: {
      turkish: [
        'güneş', 'yaz', 'sıcak', 'mutlu', 'neşeli', 'güneşli', 'sahil', 'deniz', 'tatil', 'eğlence',
        'güneş doğdu', 'yaz geldi', 'sıcak hava', 'mutlu günler', 'neşeli şarkı',
        'güneş batıyor', 'yaz günü', 'sıcaklık', 'mutluluk', 'neşe', 'eğlenmek', 'güneş ışığı',
        'yaz akşamı', 'sahil kenarı', 'deniz kıyısı', 'tatil günü', 'eğlenceli gün', 'güneşin altında',
        'yaz mevsimi', 'sıcak gün', 'mutlu anlar', 'neşeli zaman', 'güneşli hava', 'yaz rüzgarı'
      ],
      english: [
        'sun', 'summer', 'hot', 'happy', 'sunny', 'beach', 'sea', 'vacation', 'fun', 'joy',
        'sunshine', 'summer time', 'hot weather', 'happy days', 'sunny day',
        'sunset', 'summer day', 'warmth', 'happiness', 'cheerful', 'enjoying', 'sunlight',
        'summer evening', 'beach side', 'sea shore', 'vacation day', 'fun day', 'under the sun',
        'summer season', 'hot day', 'happy moments', 'cheerful time', 'sunny weather', 'summer breeze'
      ],
      spanish: [
        'sol', 'verano', 'calor', 'feliz', 'soleado', 'playa', 'mar', 'vacaciones', 'diversión',
        'sol brillante', 'tiempo de verano', 'día soleado', 'días felices',
        'atardecer', 'día de verano', 'calidez', 'felicidad', 'alegre', 'disfrutando', 'luz del sol',
        'tarde de verano', 'orilla de la playa', 'costa del mar', 'día de vacaciones', 'día divertido', 'bajo el sol',
        'temporada de verano', 'día caluroso', 'momentos felices', 'tiempo alegre', 'tiempo soleado', 'brisa de verano'
      ],
      french: [
        'soleil', 'été', 'chaud', 'heureux', 'ensoleillé', 'plage', 'mer', 'vacances', 'joie',
        'soleil brillant', 'temps d\'été', 'jour ensoleillé', 'jours heureux',
        'coucher de soleil', 'jour d\'été', 'chaleur', 'bonheur', 'joyeux', 'profiter', 'lumière du soleil',
        'soirée d\'été', 'bord de plage', 'rivage de la mer', 'jour de vacances', 'jour amusant', 'sous le soleil',
        'saison d\'été', 'jour chaud', 'moments heureux', 'temps joyeux', 'temps ensoleillé', 'brise d\'été'
      ],
      german: [
        'sonne', 'sommer', 'heiß', 'glücklich', 'sonnig', 'strand', 'meer', 'urlaub', 'freude',
        'sonnenschein', 'sommerzeit', 'sonniger tag', 'glückliche tage',
        'sonnenuntergang', 'sommertag', 'wärme', 'glück', 'fröhlich', 'genießen', 'sonnenlicht',
        'sommerabend', 'strandseite', 'meeresküste', 'urlaubstag', 'lustiger tag', 'unter der sonne',
        'sommersaison', 'heißer tag', 'glückliche momente', 'fröhliche zeit', 'sonniges wetter', 'sommerbrise'
      ]
    },
    rainy: {
      turkish: [
        'yağmur', 'huzur', 'rahatlatıcı', 'sakin', 'melankoli', 'damla', 'bulut', 'gri', 'sessiz',
        'yağmur yağıyor', 'huzurlu gün', 'sakin müzik', 'melankolik şarkı', 'yağmurlu gün',
        'yağmur damlası', 'huzur veren', 'rahatlatıcı ses', 'sakin an', 'melankolik hava', 'damla damla',
        'bulutlu gökyüzü', 'gri hava', 'sessizlik', 'yağmur sesi', 'huzurlu akşam', 'sakin gece',
        'melankolik ruh', 'yağmur sonrası', 'huzur bulmak', 'rahatlatıcı melodi', 'sakin zaman', 'yağmur altında'
      ],
      english: [
        'rain', 'peaceful', 'calm', 'relaxing', 'melancholy', 'drop', 'cloud', 'gray', 'quiet',
        'raining', 'peaceful day', 'calm music', 'melancholic song', 'rainy day',
        'raindrop', 'peaceful moment', 'relaxing sound', 'calm moment', 'melancholic mood', 'drop by drop',
        'cloudy sky', 'gray weather', 'silence', 'sound of rain', 'peaceful evening', 'calm night',
        'melancholic soul', 'after the rain', 'finding peace', 'relaxing melody', 'calm time', 'under the rain'
      ],
      spanish: [
        'lluvia', 'tranquilo', 'calma', 'relajante', 'melancolía', 'gota', 'nube', 'gris', 'tranquilo',
        'lloviendo', 'día tranquilo', 'música calmada', 'canción melancólica', 'día lluvioso',
        'gota de lluvia', 'momento tranquilo', 'sonido relajante', 'momento de calma', 'estado melancólico', 'gota a gota',
        'cielo nublado', 'tiempo gris', 'silencio', 'sonido de lluvia', 'tarde tranquila', 'noche calmada',
        'alma melancólica', 'después de la lluvia', 'encontrar paz', 'melodía relajante', 'tiempo tranquilo', 'bajo la lluvia'
      ],
      french: [
        'pluie', 'paisible', 'calme', 'relaxant', 'mélancolie', 'goutte', 'nuage', 'gris', 'silencieux',
        'il pleut', 'jour paisible', 'musique calme', 'chanson mélancolique', 'jour pluvieux',
        'goutte de pluie', 'moment paisible', 'son relaxant', 'moment de calme', 'humeur mélancolique', 'goutte à goutte',
        'ciel nuageux', 'temps gris', 'silence', 'son de la pluie', 'soirée paisible', 'nuit calme',
        'âme mélancolique', 'après la pluie', 'trouver la paix', 'mélodie relaxante', 'temps calme', 'sous la pluie'
      ],
      german: [
        'regen', 'friedlich', 'ruhig', 'entspannend', 'melancholie', 'tropfen', 'wolke', 'grau', 'still',
        'es regnet', 'friedlicher tag', 'ruhige musik', 'melancholisches lied', 'regnerischer tag',
        'regentropfen', 'friedlicher moment', 'entspannender klang', 'ruhiger moment', 'melancholische stimmung', 'tropfen für tropfen',
        'bewölkter himmel', 'graues wetter', 'stille', 'klang des regens', 'friedlicher abend', 'ruhige nacht',
        'melancholische seele', 'nach dem regen', 'frieden finden', 'entspannende melodie', 'ruhige zeit', 'unter dem regen'
      ]
    },
    snowy: {
      turkish: [
        'kar', 'kış', 'soğuk', 'sıcak', 'huzur', 'beyaz', 'buz', 'kış günü', 'sıcaklık', 'rahat',
        'kar yağıyor', 'kış geldi', 'sıcak ev', 'huzurlu kış', 'beyaz kar',
        'kar tanesi', 'kış mevsimi', 'soğuk hava', 'sıcaklık hissi', 'huzurlu an', 'beyaz örtü',
        'buz gibi', 'kış akşamı', 'sıcak içecek', 'rahatlık', 'kar yağışı', 'kış gecesi',
        'soğuk rüzgar', 'sıcak yuva', 'huzur bulmak', 'beyaz dünya', 'buzlu cam', 'kış sabahı'
      ],
      english: [
        'snow', 'winter', 'cold', 'warm', 'peaceful', 'white', 'ice', 'winter day', 'warmth', 'cozy',
        'snowing', 'winter came', 'warm home', 'peaceful winter', 'white snow',
        'snowflake', 'winter season', 'cold weather', 'feeling warm', 'peaceful moment', 'white blanket',
        'ice cold', 'winter evening', 'warm drink', 'comfort', 'snowfall', 'winter night',
        'cold wind', 'warm nest', 'finding peace', 'white world', 'icy window', 'winter morning'
      ],
      spanish: [
        'nieve', 'invierno', 'frío', 'caliente', 'tranquilo', 'blanco', 'hielo', 'día de invierno',
        'nevando', 'llegó el invierno', 'hogar cálido', 'invierno tranquilo', 'nieve blanca',
        'copo de nieve', 'temporada de invierno', 'tiempo frío', 'sensación cálida', 'momento tranquilo', 'manta blanca',
        'helado', 'tarde de invierno', 'bebida caliente', 'comodidad', 'nevada', 'noche de invierno',
        'viento frío', 'nido cálido', 'encontrar paz', 'mundo blanco', 'ventana helada', 'mañana de invierno'
      ],
      french: [
        'neige', 'hiver', 'froid', 'chaud', 'paisible', 'blanc', 'glace', 'jour d\'hiver',
        'il neige', 'l\'hiver est arrivé', 'maison chaude', 'hiver paisible', 'neige blanche',
        'flocon de neige', 'saison d\'hiver', 'temps froid', 'sensation chaude', 'moment paisible', 'couverture blanche',
        'glacé', 'soirée d\'hiver', 'boisson chaude', 'confort', 'chute de neige', 'nuit d\'hiver',
        'vent froid', 'nid chaud', 'trouver la paix', 'monde blanc', 'fenêtre glacée', 'matin d\'hiver'
      ],
      german: [
        'schnee', 'winter', 'kalt', 'warm', 'friedlich', 'weiß', 'eis', 'wintertag',
        'es schneit', 'der winter kam', 'warmes zuhause', 'friedlicher winter', 'weißer schnee',
        'schneeflocke', 'wintersaison', 'kaltes wetter', 'warmes gefühl', 'friedlicher moment', 'weiße decke',
        'eiskalt', 'winterabend', 'warmes getränk', 'komfort', 'schneefall', 'winternacht',
        'kalter wind', 'warmes nest', 'frieden finden', 'weiße welt', 'eisiges fenster', 'wintermorgen'
      ]
    },
    cloudy: {
      turkish: [
        'bulut', 'gri', 'yumuşak', 'sakin', 'melankoli', 'düşünceli', 'hafif', 'rahatlatıcı',
        'bulutlu gün', 'gri gökyüzü', 'yumuşak müzik', 'sakin şarkı', 'düşünceli gün',
        'bulutlar', 'gri hava', 'yumuşak ses', 'sakin an', 'melankolik ruh', 'düşünceli bakış',
        'hafif rüzgar', 'rahatlatıcı melodi', 'bulutlu gökyüzü', 'gri bulutlar', 'yumuşak dokunuş',
        'sakin gece', 'melankolik hava', 'düşünceli zaman', 'hafif yağmur', 'rahatlatıcı atmosfer', 'bulutlu akşam'
      ],
      english: [
        'cloud', 'gray', 'soft', 'calm', 'melancholy', 'thoughtful', 'light', 'relaxing',
        'cloudy day', 'gray sky', 'soft music', 'calm song', 'thoughtful day',
        'clouds', 'gray weather', 'soft sound', 'calm moment', 'melancholic soul', 'thoughtful gaze',
        'light wind', 'relaxing melody', 'cloudy sky', 'gray clouds', 'soft touch',
        'calm night', 'melancholic mood', 'thoughtful time', 'light rain', 'relaxing atmosphere', 'cloudy evening'
      ],
      spanish: [
        'nube', 'gris', 'suave', 'calma', 'melancolía', 'pensativo', 'ligero', 'relajante',
        'día nublado', 'cielo gris', 'música suave', 'canción calmada', 'día pensativo',
        'nubes', 'tiempo gris', 'sonido suave', 'momento de calma', 'alma melancólica', 'mirada pensativa',
        'viento ligero', 'melodía relajante', 'cielo nublado', 'nubes grises', 'toque suave',
        'noche calmada', 'estado melancólico', 'tiempo pensativo', 'lluvia ligera', 'atmósfera relajante', 'tarde nublada'
      ],
      french: [
        'nuage', 'gris', 'doux', 'calme', 'mélancolie', 'pensif', 'léger', 'relaxant',
        'jour nuageux', 'ciel gris', 'musique douce', 'chanson calme', 'jour pensif',
        'nuages', 'temps gris', 'son doux', 'moment de calme', 'âme mélancolique', 'regard pensif',
        'vent léger', 'mélodie relaxante', 'ciel nuageux', 'nuages gris', 'toucher doux',
        'nuit calme', 'humeur mélancolique', 'temps pensif', 'pluie légère', 'atmosphère relaxante', 'soirée nuageuse'
      ],
      german: [
        'wolke', 'grau', 'sanft', 'ruhig', 'melancholie', 'nachdenklich', 'leicht', 'entspannend',
        'bewölkter tag', 'grauer himmel', 'sanfte musik', 'ruhiges lied', 'nachdenklicher tag',
        'wolken', 'graues wetter', 'sanfter klang', 'ruhiger moment', 'melancholische seele', 'nachdenklicher blick',
        'leichter wind', 'entspannende melodie', 'bewölkter himmel', 'graue wolken', 'sanfte berührung',
        'ruhige nacht', 'melancholische stimmung', 'nachdenkliche zeit', 'leichter regen', 'entspannende atmosphäre', 'bewölkter abend'
      ]
    },
    cold: {
      turkish: [
        'soğuk', 'sıcak', 'rahat', 'iç mekan', 'sıcaklık', 'huzur', 'rahatlatıcı', 'yumuşak',
        'soğuk hava', 'sıcak ev', 'rahat gün', 'iç mekan müziği', 'sıcaklık hissi',
        'soğuk rüzgar', 'sıcaklık arayışı', 'rahatlık', 'içeride', 'sıcaklık bulmak', 'huzurlu an',
        'rahatlatıcı sıcaklık', 'yumuşak dokunuş', 'soğuk gece', 'sıcak yuva', 'rahat ev', 'iç mekan sıcaklığı',
        'sıcaklık hissetmek', 'huzur bulmak', 'rahatlatıcı atmosfer', 'yumuşak ışık', 'soğuk dışarı', 'sıcak içeride'
      ],
      english: [
        'cold', 'warm', 'cozy', 'indoor', 'warmth', 'peaceful', 'comfortable', 'soft',
        'cold weather', 'warm home', 'cozy day', 'indoor music', 'feeling warm',
        'cold wind', 'seeking warmth', 'comfort', 'inside', 'finding warmth', 'peaceful moment',
        'comforting warmth', 'soft touch', 'cold night', 'warm nest', 'comfortable home', 'indoor warmth',
        'feeling the warmth', 'finding peace', 'comforting atmosphere', 'soft light', 'cold outside', 'warm inside'
      ],
      spanish: [
        'frío', 'caliente', 'cómodo', 'interior', 'calor', 'tranquilo', 'confortable', 'suave',
        'tiempo frío', 'hogar cálido', 'día cómodo', 'música interior', 'sensación cálida',
        'viento frío', 'buscando calor', 'comodidad', 'adentro', 'encontrar calor', 'momento tranquilo',
        'calor reconfortante', 'toque suave', 'noche fría', 'nido cálido', 'hogar cómodo', 'calor interior',
        'sentir el calor', 'encontrar paz', 'atmósfera reconfortante', 'luz suave', 'frío afuera', 'caliente adentro'
      ],
      french: [
        'froid', 'chaud', 'confortable', 'intérieur', 'chaleur', 'paisible', 'doux',
        'temps froid', 'maison chaude', 'jour confortable', 'musique intérieure', 'sensation chaude',
        'vent froid', 'cherchant la chaleur', 'confort', 'à l\'intérieur', 'trouver la chaleur', 'moment paisible',
        'chaleur réconfortante', 'toucher doux', 'nuit froide', 'nid chaud', 'maison confortable', 'chaleur intérieure',
        'sentir la chaleur', 'trouver la paix', 'atmosphère réconfortante', 'lumière douce', 'froid dehors', 'chaud dedans'
      ],
      german: [
        'kalt', 'warm', 'gemütlich', 'innen', 'wärme', 'friedlich', 'sanft',
        'kaltes wetter', 'warmes zuhause', 'gemütlicher tag', 'innere musik', 'warmes gefühl',
        'kalter wind', 'wärme suchen', 'komfort', 'drinnen', 'wärme finden', 'friedlicher moment',
        'tröstende wärme', 'sanfte berührung', 'kalte nacht', 'warmes nest', 'gemütliches zuhause', 'innere wärme',
        'die wärme spüren', 'frieden finden', 'tröstende atmosphäre', 'sanftes licht', 'kalt draußen', 'warm drinnen'
      ]
    },
    mild: {
      turkish: [
        'mükemmel', 'güzel', 'iyi', 'hoş', 'rahat', 'huzurlu', 'keyifli', 'neşeli',
        'mükemmel gün', 'güzel hava', 'iyi hisler', 'hoş müzik', 'rahat gün',
        'mükemmel an', 'güzel zaman', 'iyi günler', 'hoş anlar', 'rahatlık', 'huzur dolu',
        'keyifli zaman', 'neşeli anlar', 'mükemmel hava', 'güzel gün', 'iyi hissetmek', 'hoş duygular',
        'rahat atmosfer', 'huzurlu zaman', 'keyifli gün', 'neşeli ruh', 'mükemmel moment', 'güzel an'
      ],
      english: [
        'perfect', 'beautiful', 'good', 'nice', 'pleasant', 'peaceful', 'enjoyable', 'happy',
        'perfect day', 'beautiful weather', 'good feelings', 'nice music', 'pleasant day',
        'perfect moment', 'beautiful time', 'good days', 'nice moments', 'comfort', 'full of peace',
        'enjoyable time', 'happy moments', 'perfect weather', 'beautiful day', 'feeling good', 'nice feelings',
        'comfortable atmosphere', 'peaceful time', 'enjoyable day', 'happy soul', 'perfect moment', 'beautiful moment'
      ],
      spanish: [
        'perfecto', 'hermoso', 'bueno', 'agradable', 'tranquilo', 'disfrutable', 'feliz',
        'día perfecto', 'hermoso tiempo', 'buenos sentimientos', 'música agradable', 'día agradable',
        'momento perfecto', 'tiempo hermoso', 'buenos días', 'momentos agradables', 'comodidad', 'lleno de paz',
        'tiempo disfrutable', 'momentos felices', 'tiempo perfecto', 'hermoso día', 'sentirse bien', 'sentimientos agradables',
        'atmósfera cómoda', 'tiempo tranquilo', 'día disfrutable', 'alma feliz', 'momento perfecto', 'hermoso momento'
      ],
      french: [
        'parfait', 'beau', 'bon', 'agréable', 'paisible', 'enjoyable', 'heureux',
        'jour parfait', 'beau temps', 'bons sentiments', 'musique agréable', 'jour agréable',
        'moment parfait', 'beau temps', 'bons jours', 'moments agréables', 'confort', 'plein de paix',
        'temps agréable', 'moments heureux', 'temps parfait', 'beau jour', 'se sentir bien', 'sentiments agréables',
        'atmosphère confortable', 'temps paisible', 'jour agréable', 'âme heureuse', 'moment parfait', 'beau moment'
      ],
      german: [
        'perfekt', 'schön', 'gut', 'angenehm', 'friedlich', 'genießbar', 'glücklich',
        'perfekter tag', 'schönes wetter', 'gute gefühle', 'angenehme musik', 'angenehmer tag',
        'perfekter moment', 'schöne zeit', 'gute tage', 'angenehme momente', 'komfort', 'voller frieden',
        'genießbare zeit', 'glückliche momente', 'perfektes wetter', 'schöner tag', 'sich gut fühlen', 'angenehme gefühle',
        'komfortable atmosphäre', 'friedliche zeit', 'genießbarer tag', 'glückliche seele', 'perfekter moment', 'schöner moment'
      ]
    },
    stormy: {
      turkish: [
        'fırtına', 'güçlü', 'yoğun', 'rüzgar', 'gök gürültüsü', 'şimşek', 'dramatik', 'enerjik',
        'fırtınalı gün', 'güçlü rüzgar', 'yoğun müzik', 'dramatik şarkı', 'enerjik fırtına',
        'fırtına geliyor', 'güçlü dalga', 'yoğun duygu', 'rüzgar esiyor', 'gök gürlüyor', 'şimşek çakıyor',
        'dramatik an', 'enerjik ruh', 'fırtınalı gece', 'güçlü ses', 'yoğun atmosfer', 'rüzgar fırtınası',
        'gök gürültüsü sesi', 'şimşek ışığı', 'dramatik hava', 'enerjik tempo', 'fırtına öncesi', 'güçlü enerji'
      ],
      english: [
        'storm', 'powerful', 'intense', 'wind', 'thunder', 'lightning', 'dramatic', 'energetic',
        'stormy day', 'strong wind', 'intense music', 'dramatic song', 'energetic storm',
        'storm coming', 'powerful wave', 'intense emotion', 'wind blowing', 'thunder roaring', 'lightning striking',
        'dramatic moment', 'energetic soul', 'stormy night', 'powerful sound', 'intense atmosphere', 'windstorm',
        'sound of thunder', 'lightning flash', 'dramatic mood', 'energetic tempo', 'before the storm', 'powerful energy'
      ],
      spanish: [
        'tormenta', 'poderoso', 'intenso', 'viento', 'trueno', 'relámpago', 'dramático', 'enérgico',
        'día tormentoso', 'viento fuerte', 'música intensa', 'canción dramática', 'tormenta enérgica',
        'tormenta acercándose', 'ola poderosa', 'emoción intensa', 'viento soplando', 'trueno rugiendo', 'relámpago golpeando',
        'momento dramático', 'alma enérgica', 'noche tormentosa', 'sonido poderoso', 'atmósfera intensa', 'ventisca',
        'sonido del trueno', 'destello de relámpago', 'estado dramático', 'tempo enérgico', 'antes de la tormenta', 'energía poderosa'
      ],
      french: [
        'tempête', 'puissant', 'intense', 'vent', 'tonnerre', 'éclair', 'dramatique', 'énergique',
        'jour tempétueux', 'vent fort', 'musique intense', 'chanson dramatique', 'tempête énergique',
        'tempête approchant', 'vague puissante', 'émotion intense', 'vent soufflant', 'tonnerre grondant', 'éclair frappant',
        'moment dramatique', 'âme énergique', 'nuit tempétueuse', 'son puissant', 'atmosphère intense', 'tempête de vent',
        'son du tonnerre', 'éclair de foudre', 'humeur dramatique', 'tempo énergique', 'avant la tempête', 'énergie puissante'
      ],
      german: [
        'sturm', 'mächtig', 'intensiv', 'wind', 'donner', 'blitz', 'dramatisch', 'energisch',
        'stürmischer tag', 'starker wind', 'intensive musik', 'dramatisches lied', 'energischer sturm',
        'sturm kommt', 'mächtige welle', 'intensive emotion', 'wind weht', 'donner brüllt', 'blitz schlägt ein',
        'dramatischer moment', 'energische seele', 'stürmische nacht', 'mächtiger klang', 'intensive atmosphäre', 'windsturm',
        'klang des donner', 'blitzlicht', 'dramatische stimmung', 'energisches tempo', 'vor dem sturm', 'mächtige energie'
      ]
    }
  };

  // Hava durumuna göre terimleri seç
  let selectedTerms;
  if (condition === 'clear' && temp > 20) selectedTerms = terms.sunny_hot;
  else if (condition === 'rain' || condition === 'drizzle') selectedTerms = terms.rainy;
  else if (condition === 'snow') selectedTerms = terms.snowy;
  else if (condition === 'clouds') selectedTerms = terms.cloudy;
  else if (temp < 10) selectedTerms = terms.cold;
  else if (temp >= 15 && temp <= 25) selectedTerms = terms.mild;
  else if (condition === 'thunderstorm') selectedTerms = terms.stormy;
  else selectedTerms = terms.mild;
  
  // Her dilden terimleri döndür
  return selectedTerms;
};

// Şarkı adının geçerli olup olmadığını kontrol et (sadece şarkı, şarkıcı veya albüm değil)
const isValidTrack = (track) => {
  const title = track.name.toLowerCase().trim();
  const artistNames = track.artists.map(a => a.name.toLowerCase().trim());
  const albumName = track.album.name.toLowerCase().trim();
  
  // Şarkı adı çok kısa ise (muhtemelen şarkıcı adı veya geçersiz)
  if (title.length < 3) return false;
  
  // Şarkı adı sadece şarkıcı adı ise (tam eşleşme)
  if (artistNames.some(artist => artist === title)) return false;
  
  // Şarkı adı sadece albüm adı ise (tam eşleşme)
  if (albumName === title) return false;
  
  // "Greatest Hits", "Best Of", "Collection" gibi albüm isimleri şarkı değil
  const albumKeywords = ['greatest hits', 'best of', 'collection', 'anthology', 'compilation', 'the best', 'greatest', 'hits'];
  if (albumKeywords.some(keyword => albumName.includes(keyword) && title === albumName)) return false;
  
  // Şarkı adı sadece sayı veya özel karakter ise (muhtemelen geçersiz)
  if (/^[\d\s\-_]+$/.test(title)) return false;
  
  // Şarkı adı çok uzun ise (muhtemelen albüm açıklaması veya geçersiz)
  if (title.length > 100) return false;
  
  return true;
};

// Spotify'da şarkı ara (sadece şarkı sözlerine göre, şarkıcı adı değil)
export const searchSpotifyTracks = async (query, limit = 20) => {
  try {
    // Arama sorgusu - sadece şarkı adlarında ve şarkı sözlerinde ara (şarkıcı adında değil)
    // Spotify'da şarkı adına göre arama yapıyoruz, şarkıcı adına göre değil
    const encodedQuery = encodeURIComponent(query);
    // TR market'i Türkçe şarkılar için, ayrıca global şarkılar da gelir
    const data = await spotifyRequest(`/search?q=${encodedQuery}&type=track&limit=${limit * 3}&market=TR`);
    
    // Sadece geçerli şarkıları filtrele (şarkıcı veya albüm değil, gerçek şarkılar)
    // Ayrıca şarkı adında arama teriminin geçtiğinden emin ol
    const queryLower = query.toLowerCase();
    const validTracks = data.tracks.items
      .filter(track => {
        // Önce temel validasyon
        if (!isValidTrack(track)) return false;
        
        // Şarkı adında veya albüm adında arama terimi geçiyor mu kontrol et
        const title = track.name.toLowerCase();
        const album = track.album.name.toLowerCase();
        const searchWords = queryLower.split(' ').filter(w => w.length > 2); // 2 karakterden uzun kelimeler
        
        // En az bir kelime şarkı adında veya albüm adında geçmeli
        const hasMatch = searchWords.some(word => 
          title.includes(word) || album.includes(word)
        );
        
        return hasMatch;
      })
      .slice(0, limit)
      .map(track => ({
        id: track.id,
        title: track.name,
        artist: track.artists.map(a => a.name).join(', '),
        album: track.album.name,
        albumImage: track.album.images[0]?.url || track.album.images[1]?.url || '',
        previewUrl: track.preview_url,
        externalUrl: track.external_urls.spotify,
        duration: track.duration_ms,
        popularity: track.popularity
      }));
    
    console.log(`🔍 "${query}" için ${validTracks.length} geçerli şarkı bulundu (toplam ${data.tracks.items.length} sonuçtan)`);
    return validTracks;
  } catch (error) {
    console.error('Spotify arama hatası:', error);
    throw error;
  }
};

// Şarkı özelliklerini al (Audio Features)
export const getTrackAudioFeatures = async (trackId) => {
  try {
    const data = await spotifyRequest(`/audio-features/${trackId}`);
    return data;
  } catch (error) {
    console.error('Audio features hatası:', error);
    return null;
  }
};

// Birden fazla şarkının özelliklerini al
export const getMultipleTrackFeatures = async (trackIds) => {
  try {
    const ids = trackIds.slice(0, 100).join(','); // Spotify limit: 100
    const data = await spotifyRequest(`/audio-features?ids=${ids}`);
    return data.audio_features;
  } catch (error) {
    console.error('Multiple audio features hatası:', error);
    return [];
  }
};

// Hava durumuna göre Spotify şarkıları bul
export const getWeatherBasedSpotifyTracks = async (weatherData, count = 25) => {
  console.log('🎵 Spotify\'da hava durumuna göre şarkı aranıyor...');
  
  const searchTerms = getSearchTerms(weatherData);
  const audioFeatures = getWeatherBasedAudioFeatures(weatherData);
  
  console.log('🔍 Arama terimleri:', searchTerms);
  console.log('🎼 Hedef audio features:', audioFeatures);

  // Her dilden şarkı sözü içeren şarkıları ara
  const allTracks = [];
  const tracksByLanguage = {
    turkish: [],
    english: [],
    spanish: [],
    french: [],
    german: []
  };
  
  // Her dil için arama terimlerini kullan
  const languageMap = {
    turkish: searchTerms.turkish || [],
    english: searchTerms.english || [],
    spanish: searchTerms.spanish || [],
    french: searchTerms.french || [],
    german: searchTerms.german || []
  };
  
  // Her dilden 5 şarkı bulmak için arama yap
  const searchPromises = [];
  
  Object.keys(languageMap).forEach(lang => {
    const terms = languageMap[lang];
    // Her dilden 5 şarkı bulmak için 5 farklı terim kullan
    const selectedTerms = terms.slice(0, 5);
    
    selectedTerms.forEach(term => {
      searchPromises.push(
        searchSpotifyTracks(term, 3).then(tracks => {
          return { lang, tracks };
        }).catch(err => {
          console.warn(`"${term}" (${lang}) için hata:`, err);
          return { lang, tracks: [] };
        })
      );
    });
  });
  
  const searchResults = await Promise.all(searchPromises);
  
  // Sonuçları dillere göre grupla
  searchResults.forEach(({ lang, tracks }) => {
    tracksByLanguage[lang].push(...tracks);
  });

  // Her dil grubundan tekrarları kaldır
  Object.keys(tracksByLanguage).forEach(lang => {
    const uniqueLangTracks = [];
    const seenIds = new Set();
    const seenTracks = new Set();
    
    for (const track of tracksByLanguage[lang]) {
      const trackKey = `${track.artist.toLowerCase().trim()}|${track.title.toLowerCase().trim()}`;
      
      if (!seenIds.has(track.id) && !seenTracks.has(trackKey)) {
        uniqueLangTracks.push(track);
        seenIds.add(track.id);
        seenTracks.add(trackKey);
      }
    }
    
    tracksByLanguage[lang] = uniqueLangTracks;
    console.log(`📊 ${lang}: ${uniqueLangTracks.length} benzersiz şarkı bulundu`);
  });
  
  // Tüm şarkıları birleştir
  const allUniqueTracks = [];
  Object.values(tracksByLanguage).forEach(tracks => {
    allUniqueTracks.push(...tracks);
  });
  
  // Her dil grubundan şarkı özelliklerini al ve skorla
  const tracksPerLanguage = 5;
  const selectedTracks = [];

  // Her dil grubundan şarkıları işle
  for (const lang of Object.keys(tracksByLanguage)) {
    const langTracks = tracksByLanguage[lang];
    if (langTracks.length === 0) continue;

    // Bu dil grubundaki şarkıların ID'lerini al
    const langTrackIds = langTracks.map(t => t.id);
    const langFeatures = await getMultipleTrackFeatures(langTrackIds);
    
    // Şarkıları skorla
    const scoredLangTracks = langTracks.map((track, idx) => {
      const feature = langFeatures[idx];
      if (!feature) return { track, score: 0 };

      const energyDiff = Math.abs(feature.energy - audioFeatures.energy);
      const valenceDiff = Math.abs(feature.valence - audioFeatures.valence);
      const danceabilityDiff = Math.abs(feature.danceability - audioFeatures.danceability);
      const tempoDiff = Math.abs(feature.tempo - audioFeatures.tempo) / 200;
      const acousticnessDiff = Math.abs(feature.acousticness - audioFeatures.acousticness);

      const score = 1 - (
        energyDiff * 0.3 +
        valenceDiff * 0.3 +
        danceabilityDiff * 0.2 +
        tempoDiff * 0.1 +
        acousticnessDiff * 0.1
      );

      return {
        track: {
          ...track,
          audioFeatures: feature
        },
        score: score + (track.popularity / 100) * 0.1
      };
    });

    // En yüksek skorlu şarkıları seç
    scoredLangTracks.sort((a, b) => b.score - a.score);
    const topLangTracks = scoredLangTracks.slice(0, tracksPerLanguage);

    topLangTracks.forEach(item => {
      const weather = weatherData.weather[0];
      const main = weatherData.main;
      
      // Hava durumuna özel açıklama oluştur
      const reason = generateSpotifyReason(item.track, weather, main, item.track.audioFeatures);
      
      selectedTracks.push({
        ...item.track,
        mood: getMoodFromFeatures(item.track.audioFeatures),
        reason: reason,
        score: item.score,
        language: lang
      });
    });
  }

  // Sonuçları karıştır (dillerin sırasını karıştır)
  const shuffled = selectedTracks.sort(() => Math.random() - 0.5);

  console.log(`✅ Toplam ${shuffled.length} şarkı seçildi (her dilden ${tracksPerLanguage} şarkı)`);
  return shuffled.slice(0, count);
};

// Audio features'dan mood belirle
const getMoodFromFeatures = (features) => {
  if (!features) return 'Bilinmiyor';
  
  if (features.valence > 0.7 && features.energy > 0.7) return 'Neşeli ve Enerjik';
  if (features.valence > 0.7) return 'Neşeli';
  if (features.valence < 0.4 && features.energy < 0.4) return 'Melankolik';
  if (features.energy > 0.7) return 'Enerjik';
  if (features.danceability > 0.7) return 'Dans Edilebilir';
  if (features.acousticness > 0.7) return 'Akustik';
  if (features.valence < 0.4) return 'Duygusal';
  
  return 'Dengeli';
};

// Spotify şarkısı için açıklama oluştur
const generateSpotifyReason = (track, weather, main, audioFeatures) => {
  const condition = weather.main.toLowerCase();
  const temp = main.temp;
  
  const reasons = [];
  
  if (audioFeatures) {
    if (audioFeatures.energy > 0.7) {
      reasons.push('yüksek enerji seviyesi');
    }
    if (audioFeatures.valence > 0.7) {
      reasons.push('neşeli tonu');
    }
    if (audioFeatures.danceability > 0.7) {
      reasons.push('dans edilebilir ritmi');
    }
    if (audioFeatures.acousticness > 0.6) {
      reasons.push('akustik karakteri');
    }
  }
  
  let baseReason = '';
  if (condition === 'clear' && temp > 20) {
    baseReason = `Güneşli ve ${temp}°C sıcaklıkta`;
  } else if (condition === 'rain') {
    baseReason = `Yağmurlu havada`;
  } else if (condition === 'snow') {
    baseReason = `Karlı havada`;
  } else if (condition === 'clouds') {
    baseReason = `Bulutlu havada`;
  } else if (temp < 10) {
    baseReason = `Soğuk havada`;
  } else {
    baseReason = `${temp}°C sıcaklıkta`;
  }
  
  const featureReasons = reasons.length > 0 ? ` ${reasons.join(', ')} ile` : '';
  return `${baseReason}${featureReasons} dinlemek için mükemmel bir seçim.`;
};

// Şarkı önerilerini formatla (UI için - sadece şarkı bilgileri)
export const formatSpotifyRecommendations = (tracks) => {
  return tracks
    .filter(track => track.title && track.artist) // Sadece geçerli şarkılar
    .map(track => ({
      title: track.title,
      artist: track.artist,
      mood: track.mood || 'Bilinmiyor',
      reason: track.reason || 'Hava durumuna uygun',
      spotifyUrl: track.externalUrl,
      previewUrl: track.previewUrl,
      albumImage: track.albumImage, // Görsel için tutuyoruz ama albüm adını göstermiyoruz
      duration: track.duration,
      popularity: track.popularity
    }));
};

