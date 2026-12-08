/**
 * Vòng Quay Nhân Phẩm — HTML5 Canvas Wheel + Story 9:16 Export
 */
window.FoodWheel = (function () {
  const COLORS = [
    '#FF6B2B', '#F59E0B', '#1E56C5', '#10B981',
    '#EC4899', '#8B5CF6', '#0EA5E9', '#EF4444'
  ];

  let allRestaurants = [];
  let activePool = [];
  let currentRotation = 0;
  let isSpinning = false;
  let lastWinner = null;

  const canvas = document.getElementById('wheelCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;

  function truncate(str, max) {
    return str.length > max ? str.slice(0, max - 1) + '…' : str;
  }

  function drawWheel() {
    if (!ctx || !canvas) return;
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const radius = cx - 8;

    ctx.clearRect(0, 0, size, size);

    const list = activePool.length ? activePool : allRestaurants;
    if (!list.length) return;

    const sliceAngle = (2 * Math.PI) / list.length;

    list.forEach((item, i) => {
      const start = currentRotation + i * sliceAngle;
      const end = start + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Draw text
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px Inter, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 4;
      ctx.fillText(truncate(item.name, 17), radius - 16, 5);
      ctx.restore();
    });
  }

  function setBudgetMax(maxPrice) {
    if (maxPrice >= 999) {
      activePool = allRestaurants.slice();
    } else if (maxPrice >= 120) {
      activePool = allRestaurants.filter(r => r.max_price >= 50);
    } else {
      activePool = allRestaurants.filter(r => r.min_price <= maxPrice);
    }
    if (!activePool.length) {
      activePool = allRestaurants.slice();
    }
    drawWheel();
  }

  function spin(onWinner) {
    if (isSpinning || !activePool.length) return;
    isSpinning = true;

    const spinBtn = document.getElementById('spinBtn');
    if (spinBtn) spinBtn.disabled = true;

    const extraSpins = 5 + Math.random() * 3;
    const targetDelta = extraSpins * 2 * Math.PI + Math.random() * 2 * Math.PI;
    const startRot = currentRotation;
    const duration = 3800;
    const startTime = performance.now();

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function animate(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      currentRotation = startRot + targetDelta * easeOutQuart(progress);
      drawWheel();

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        isSpinning = false;
        if (spinBtn) spinBtn.disabled = false;

        // Pointer is at top (-PI/2)
        const sliceAngle = (2 * Math.PI) / activePool.length;
        const normalized = (((-Math.PI / 2 - currentRotation) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        const winningIndex = Math.floor(normalized / sliceAngle) % activePool.length;
        lastWinner = activePool[winningIndex];
        renderWinner(lastWinner);
        if (typeof onWinner === 'function') onWinner(lastWinner);
      }
    }

    requestAnimationFrame(animate);
  }

  function renderWinner(item) {
    const placeholder = document.getElementById('wheelPlaceholder');
    const winnerBox = document.getElementById('wheelWinner');
    if (!placeholder || !winnerBox || !item) return;

    placeholder.hidden = true;
    winnerBox.hidden = false;

    document.getElementById('winnerName').textContent = item.name;
    document.getElementById('winnerDish').textContent = '🍽️ Gợi ý món: ' + item.featured_dish;
    document.getElementById('winnerPrice').textContent = '💰 ' + item.price_range;
    document.getElementById('winnerHours').textContent = '🕒 ' + item.open_hours;
    document.getElementById('winnerAddress').textContent = '📍 ' + item.address + ' (' + item.areas + ')';
    document.getElementById('winnerPeak').textContent = '⚠️ Giờ cao điểm: ' + (item.peak_hours || 'Chưa cập nhật');
    document.getElementById('winnerMapBtn').href = item.map_url || '#';
  }

  function downloadStoryCard() {
    if (!lastWinner) return;
    const c = document.getElementById('storyCanvas');
    if (!c) return;
    const sctx = c.getContext('2d');
    const W = c.width;
    const H = c.height;

    // Gradient background
    const grad = sctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#082B6B');
    grad.addColorStop(0.55, '#0B3D91');
    grad.addColorStop(1, '#FF6B2B');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, W, H);

    // Decorative circles
    sctx.fillStyle = 'rgba(255,255,255,0.08)';
    sctx.beginPath();
    sctx.arc(160, 220, 260, 0, Math.PI * 2);
    sctx.fill();
    sctx.beginPath();
    sctx.arc(W - 120, H - 240, 320, 0, Math.PI * 2);
    sctx.fill();

    // Top badge
    sctx.fillStyle = '#F59E0B';
    roundRect(sctx, 250, 210, 580, 74, 37);
    sctx.fill();
    sctx.fillStyle = '#0F172A';
    sctx.font = '800 32px Inter, sans-serif';
    sctx.textAlign = 'center';
    sctx.fillText('🎲 VÒNG QUAY NHÂN PHẨM ULIS', W / 2, 258);

    // Title
    sctx.fillStyle = '#FFFFFF';
    sctx.font = '900 66px Inter, sans-serif';
    sctx.fillText('HÔM NAY VŨ TRỤ', W / 2, 410);
    sctx.fillStyle = '#FDE68A';
    sctx.fillText('CHỐT KÈO NÀY!', W / 2, 495);

    // White Card
    sctx.fillStyle = '#FFFFFF';
    roundRect(sctx, 90, 590, W - 180, 780, 44);
    sctx.fill();

    sctx.fillStyle = '#0B3D91';
    sctx.font = '900 54px Inter, sans-serif';
    wrapCenterText(sctx, lastWinner.name, W / 2, 720, W - 260, 68);

    sctx.fillStyle = '#FF6B2B';
    sctx.font = '700 38px Inter, sans-serif';
    wrapCenterText(sctx, '🍽️ ' + lastWinner.featured_dish, W / 2, 895, W - 260, 50);

    sctx.fillStyle = '#334155';
    sctx.font = '600 34px Inter, sans-serif';
    sctx.fillText('💰 Giá: ' + lastWinner.price_range, W / 2, 1030);
    sctx.fillText('🕒 Mở cửa: ' + lastWinner.open_hours, W / 2, 1095);
    wrapCenterText(sctx, '📍 ' + lastWinner.address, W / 2, 1170, W - 260, 46);

    // Verified pill inside card
    sctx.fillStyle = '#E8F0FE';
    roundRect(sctx, 210, 1255, W - 420, 68, 34);
    sctx.fill();
    sctx.fillStyle = '#0B3D91';
    sctx.font = '700 28px Inter, sans-serif';
    sctx.fillText('✓ Đã kiểm chứng bởi The Foodiez', W / 2, 1299);

    // Footer branding
    sctx.fillStyle = '#FFFFFF';
    sctx.font = '800 42px Inter, sans-serif';
    sctx.fillText('VNU FoodMap · The Foodiez Nhóm 88', W / 2, 1620);
    sctx.font = '500 30px Inter, sans-serif';
    sctx.fillStyle = 'rgba(255,255,255,0.88)';
    sctx.fillText('Chốt đơn trong 3 phút, chuẩn ví sinh viên ULIS!', W / 2, 1680);

    const link = document.createElement('a');
    link.download = 'VNU-FoodMap-Story-' + lastWinner.id + '.png';
    link.href = c.toDataURL('image/png');
    link.click();
  }

  function roundRect(ctx2d, x, y, w, h, r) {
    ctx2d.beginPath();
    ctx2d.moveTo(x + r, y);
    ctx2d.arcTo(x + w, y, x + w, y + h, r);
    ctx2d.arcTo(x + w, y + h, x, y + h, r);
    ctx2d.arcTo(x, y + h, x, y, r);
    ctx2d.arcTo(x, y, x + w, y, r);
    ctx2d.closePath();
  }

  function wrapCenterText(ctx2d, text, x, y, maxWidth, lineHeight) {
    const words = String(text).split(' ');
    let line = '';
    let currentY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (ctx2d.measureText(testLine).width > maxWidth && n > 0) {
        ctx2d.fillText(line.trim(), x, currentY);
        line = words[n] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx2d.fillText(line.trim(), x, currentY);
  }

  function init(restaurants) {
    allRestaurants = restaurants.slice();
    activePool = restaurants.slice();
    drawWheel();

    document.querySelectorAll('.wheel-budget-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.wheel-budget-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        setBudgetMax(Number(btn.dataset.wheelMax));
      });
    });

    const spinBtn = document.getElementById('spinBtn');
    const spinAgainBtn = document.getElementById('spinAgainBtn');
    const shareBtn = document.getElementById('shareStoryBtn');

    if (spinBtn) spinBtn.addEventListener('click', () => spin());
    if (spinAgainBtn) spinAgainBtn.addEventListener('click', () => spin());
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        downloadStoryCard();
        if (window.showToast) window.showToast('Đã tải ảnh thẻ Story 9:16! Sẵn sàng đăng FB/IG 📸', 'success');
      });
    }
  }

  return { init };
})();
