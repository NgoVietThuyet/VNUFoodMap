/**
 * Bản đồ số tương tác bằng Leaflet + OpenStreetMap (miễn phí, không cần API Key).
 * Phân màu marker theo khoảng giá: Xanh lá (<=35k), Vàng cam (35k-55k), Đỏ (>55k).
 */
window.FoodMap = (function () {
  let mapInstance = null;
  let markersLayer = null;

  function getMarkerColor(item) {
    const avg = (item.min_price + item.max_price) / 2;
    if (avg <= 35) return '#10B981'; // Green
    if (avg <= 55) return '#F59E0B'; // Amber
    return '#EF4444';                // Red
  }

  function createColoredIcon(color, label) {
    return L.divIcon({
      className: 'custom-food-pin',
      html: `<div style="
        width:28px;height:28px;border-radius:50%;
        background:${color};border:3px solid #FFFFFF;
        box-shadow:0 3px 10px rgba(0,0,0,0.3);
        display:flex;align-items:center;justify-content:center;
        color:#fff;font-size:12px;font-weight:800;font-family:Inter,sans-serif;
      ">${label}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14]
    });
  }

  function init(restaurants) {
    const mapEl = document.getElementById('foodLeafletMap');
    if (!mapEl || typeof L === 'undefined') return;

    if (!mapInstance) {
      mapInstance = L.map('foodLeafletMap', { scrollWheelZoom: false }).setView([21.0398, 105.7834], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstance);
      markersLayer = L.layerGroup().addTo(mapInstance);
    }

    markersLayer.clearLayers();

    // ULIS Campus Marker
    L.marker([21.0392, 105.7817], {
      icon: createColoredIcon('#0B3D91', '🎓')
    })
      .addTo(markersLayer)
      .bindPopup('<strong>ĐH Ngoại ngữ (ULIS – ĐHQGHN)</strong><br>Số 2 Phạm Văn Đồng, Cầu Giấy');

    // Restaurant Markers
    restaurants.forEach(item => {
      if (!item.lat || !item.lng) return;
      const color = getMarkerColor(item);
      const popupHtml = `
        <div style="font-family:Inter,sans-serif;min-width:200px;">
          <strong style="color:#0B3D91;font-size:14px;">${item.name}</strong><br>
          <span style="color:#FF6B2B;font-weight:700;font-size:12px;">💰 ${item.price_range}</span> ·
          <span style="font-size:12px;color:#475569;">🕒 ${item.open_hours}</span><br>
          <span style="font-size:12px;color:#334155;">📍 ${item.address}</span><br>
          <span style="font-size:11px;color:#C2410C;">⚠️ Cao điểm: ${item.peak_hours || 'Không rõ'}</span><br>
          <a href="${item.map_url}" target="_blank" rel="noopener noreferrer"
             style="display:inline-block;margin-top:8px;padding:5px 10px;background:#0B3D91;color:#fff;border-radius:999px;font-size:12px;font-weight:700;text-decoration:none;">
            Chỉ đường Google Maps →
          </a>
        </div>
      `;

      L.marker([item.lat, item.lng], {
        icon: createColoredIcon(color, '🍜')
      })
        .addTo(markersLayer)
        .bindPopup(popupHtml);
    });
  }

  return { init };
})();
