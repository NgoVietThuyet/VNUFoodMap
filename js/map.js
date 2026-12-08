/**
 * Bản đồ số tương tác bằng Leaflet + OpenStreetMap (miễn phí, không cần API Key).
 * Giới hạn chặt trong bán kính 5km quanh VNU (ĐHQGHN - Xuân Thủy / ULIS).
 * Phân màu marker theo khoảng giá: Xanh lá (<=35k), Vàng cam (35k-55k), Đỏ (>55k).
 */
window.FoodMap = (function () {
  const VNU_CENTER = [21.0381, 105.7825]; // Trung tâm ĐHQGHN / ULIS (Xuân Thủy - Phạm Văn Đồng)
  const MAX_RADIUS_KM = 5;

  // Khung giới hạn ~5km quanh VNU (1 độ lat ~ 111km, 1 độ lng ở HN ~ 103.8km)
  const LAT_DELTA = 0.046;
  const LNG_DELTA = 0.049;
  const VNU_BOUNDS = [
    [VNU_CENTER[0] - LAT_DELTA, VNU_CENTER[1] - LNG_DELTA],
    [VNU_CENTER[0] + LAT_DELTA, VNU_CENTER[1] + LNG_DELTA]
  ];

  let mapInstance = null;
  let markersLayer = null;

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = deg => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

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
      mapInstance = L.map('foodLeafletMap', {
        scrollWheelZoom: false,
        center: VNU_CENTER,
        zoom: 15,
        minZoom: 13,
        maxZoom: 18,
        maxBounds: VNU_BOUNDS,
        maxBoundsViscosity: 1.0
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstance);

      // Vẽ vòng tròn bán kính 5km quanh VNU
      L.circle(VNU_CENTER, {
        radius: MAX_RADIUS_KM * 1000,
        color: '#0B3D91',
        weight: 2,
        dashArray: '8 6',
        fillColor: '#0B3D91',
        fillOpacity: 0.04,
        interactive: false
      }).addTo(mapInstance);

      markersLayer = L.layerGroup().addTo(mapInstance);
    }

    markersLayer.clearLayers();

    // VNU - ULIS Campus Center Marker
    L.marker(VNU_CENTER, {
      icon: createColoredIcon('#0B3D91', '🎓')
    })
      .addTo(markersLayer)
      .bindPopup('<strong>ĐHQGHN – ĐH Ngoại ngữ (VNU / ULIS)</strong><br>Tâm bản đồ bán kính 5km · Xuân Thủy, Cầu Giấy');

    // Chỉ hiển thị các quán nằm trong bán kính <= 5km quanh VNU
    restaurants.forEach(item => {
      if (!item.lat || !item.lng) return;
      const distKm = haversineKm(VNU_CENTER[0], VNU_CENTER[1], item.lat, item.lng);
      if (distKm > MAX_RADIUS_KM) return;

      const distLabel = distKm < 1
        ? `${Math.round(distKm * 1000)}m từ VNU`
        : `${distKm.toFixed(1)}km từ VNU`;

      const color = getMarkerColor(item);
      const popupHtml = `
        <div style="font-family:Inter,sans-serif;min-width:210px;">
          <strong style="color:#0B3D91;font-size:14px;">${item.name}</strong><br>
          <span style="color:#FF6B2B;font-weight:700;font-size:12px;">💰 ${item.price_range}</span> ·
          <span style="font-size:12px;color:#0B3D91;font-weight:600;">📏 ~${distLabel}</span><br>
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
