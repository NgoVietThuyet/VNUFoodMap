/**
 * Module kết nối 2 chiều với Google Sheets thông qua Google Apps Script Web App.
 * Tự động cache trong localStorage và fallback mượt mà về dữ liệu nội bộ nếu chưa cấu hình URL.
 */
window.SheetsDB = (function () {
  const CACHE_KEY = 'vnu_foodmap_cache_v1';

  function getApiUrl() {
    return (window.VNU_CONFIG && window.VNU_CONFIG.APPS_SCRIPT_URL || '').trim();
  }

  function normalizeRestaurant(item, idx) {
    return {
      id: Number(item.id) || idx + 1,
      name: String(item.name || '').trim(),
      address: String(item.address || '').trim(),
      map_url: String(item.map_url || '#').trim(),
      price_range: String(item.price_range || '').trim(),
      min_price: Number(item.min_price) || 0,
      max_price: Number(item.max_price) || 0,
      areas: String(item.areas || '').trim(),
      street_group: String(item.street_group || '').trim(),
      open_hours: String(item.open_hours || '').trim(),
      strengths: String(item.strengths || '').trim(),
      weaknesses: String(item.weaknesses || '').trim(),
      hygiene: String(item.hygiene || 'Sạch sẽ').trim(),
      peak_hours: String(item.peak_hours || '').trim(),
      tags: String(item.tags || '').toLowerCase(),
      badges: String(item.badges || '').trim(),
      image_url: String(item.image_url || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80').trim(),
      lat: Number(item.lat) || 21.0385,
      lng: Number(item.lng) || 105.7830,
      featured_dish: String(item.featured_dish || 'Món đặc trưng của quán').trim()
    };
  }

  async function loadDatabase() {
    const apiUrl = getApiUrl();
    const fallback = {
      source: 'local',
      restaurants: window.VNU_FALLBACK_RESTAURANTS.map(normalizeRestaurant),
      reviews: window.VNU_FALLBACK_REVIEWS.slice()
    };

    if (!apiUrl) {
      return fallback;
    }

    // Check fresh cache first for fast 4G experience
    try {
      const cachedRaw = localStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        const ttlMs = (window.VNU_CONFIG.CACHE_TTL_MINUTES || 10) * 60 * 1000;
        if (Date.now() - cached.savedAt < ttlMs && Array.isArray(cached.restaurants) && cached.restaurants.length > 0) {
          return {
            source: 'sheets-cache',
            restaurants: cached.restaurants.map(normalizeRestaurant),
            reviews: cached.reviews && cached.reviews.length ? cached.reviews : fallback.reviews
          };
        }
      }
    } catch (_) {
      // Ignore storage errors
    }

    try {
      const response = await fetch(`${apiUrl}?action=all`, { method: 'GET' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      if (!data.ok) throw new Error(data.error || 'Sheets API error');

      const restaurants = Array.isArray(data.restaurants) && data.restaurants.length
        ? data.restaurants.map(normalizeRestaurant)
        : fallback.restaurants;
      const reviews = Array.isArray(data.reviews) && data.reviews.length
        ? data.reviews
        : fallback.reviews;

      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          savedAt: Date.now(),
          restaurants,
          reviews
        }));
      } catch (_) {}

      return { source: 'sheets-live', restaurants, reviews };
    } catch (err) {
      console.warn('[VNU FoodMap] Không tải được Google Sheets, dùng dữ liệu dự phòng:', err);
      return fallback;
    }
  }

  async function postRecord(payload) {
    const apiUrl = getApiUrl();
    if (!apiUrl) {
      // Demo mode when APPS_SCRIPT_URL is not configured yet
      return {
        ok: true,
        demo: true,
        message: 'Đã ghi nhận ở chế độ Demo (chưa gắn link Google Apps Script trong js/config.js).'
      };
    }

    // Use text/plain to avoid CORS preflight OPTIONS with Google Apps Script
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error('Lỗi kết nối Google Sheets (' + response.status + ')');
    }

    const result = await response.json();
    if (!result.ok) {
      throw new Error(result.error || 'Không thể lưu dữ liệu');
    }

    try { localStorage.removeItem(CACHE_KEY); } catch (_) {}
    return result;
  }

  return { loadDatabase, postRecord };
})();
