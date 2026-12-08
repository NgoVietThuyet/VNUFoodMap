/**
 * VNU FoodMap — Main Application Controller
 * The Foodiez - Nhóm 88 (ULIS - ĐHQGHN)
 */
(function () {
  const state = {
    restaurants: [],
    reviews: [],
    search: '',
    budget: 'all',
    area: 'all',
    utility: 'all',
    mood: null
  };

  // ================= TOAST HELPER =================
  window.showToast = function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ================= APPLY CONFIG =================
  function applyConfig() {
    const cfg = window.VNU_CONFIG;
    if (!cfg) return;

    const videoFrame = document.getElementById('promoVideoFrame');
    if (videoFrame && cfg.YOUTUBE_EMBED_URL) {
      videoFrame.src = cfg.YOUTUBE_EMBED_URL;
    }

    if (cfg.CONTACT) {
      const phone = document.getElementById('contactPhone');
      const email = document.getElementById('contactEmail');
      const fb = document.getElementById('contactFanpage');
      const addr = document.getElementById('contactAddress');
      if (phone) { phone.textContent = cfg.CONTACT.phoneDisplay; phone.href = cfg.CONTACT.phoneHref; }
      if (email) { email.textContent = cfg.CONTACT.email; email.href = 'mailto:' + cfg.CONTACT.email; }
      if (fb) { fb.textContent = cfg.CONTACT.fanpageDisplay; fb.href = cfg.CONTACT.fanpageUrl; }
      if (addr) { addr.textContent = cfg.CONTACT.address; }
    }
  }

  // ================= FILTERING LOGIC =================
  function matchesBudget(item, budget) {
    if (budget === 'all') return true;
    if (budget === 'under25') return item.min_price <= 25;
    if (budget === '25to35') return item.min_price <= 35 && item.max_price >= 25;
    if (budget === '35to50') return item.min_price <= 50 && item.max_price >= 35;
    if (budget === 'over50') return item.max_price > 50;
    return true;
  }

  function matchesMood(item, mood) {
    if (!mood) return true;
    if (mood === 'broke') return item.min_price <= 25;
    if (mood === 'hot') return item.tags.includes('co-dieu-hoa');
    if (mood === 'rush') return item.tags.includes('phuc-vu-nhanh');
    if (mood === 'group') return item.tags.includes('di-nhom');
    if (mood === 'late') return item.tags.includes('mo-toi-muon');
    return true;
  }

  function getFilteredRestaurants() {
    const q = state.search.trim().toLowerCase();
    return state.restaurants.filter(item => {
      if (q) {
        const hay = `${item.name} ${item.address} ${item.featured_dish} ${item.areas} ${item.strengths}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (!matchesBudget(item, state.budget)) return false;
      if (state.area !== 'all') {
        const areaHay = `${item.areas} ${item.street_group} ${item.address}`.toLowerCase();
        if (!areaHay.includes(state.area.toLowerCase())) return false;
      }
      if (state.utility !== 'all') {
        if (!item.tags.includes(state.utility)) return false;
      }
      if (!matchesMood(item, state.mood)) return false;
      return true;
    });
  }

  function renderBadges(badgesStr, compact = false) {
    if (!badgesStr) return '';
    const list = badgesStr
      .split(',')
      .map(b => b.trim())
      .filter(Boolean);
    if (!list.length) return '';

    const visible = compact ? list.slice(0, 1) : list;
    const html = visible.map(badge => {
      let cls = 'award-badge';
      let icon = '🍚';
      if (badge.includes('K60')) { cls += ' k60'; icon = '🏆'; }
      else if (badge.includes('Sạch')) { cls += ' clean'; icon = '🧼'; }
      return `<span class="${cls}">${icon} ${escapeHtml(badge)}</span>`;
    }).join('');

    if (compact && list.length > 1) {
      return html + `<span class="award-badge k60" title="${escapeHtml(list.slice(1).join(', '))}">+${list.length - 1}</span>`;
    }
    return html;
  }

  function renderFoodGrid() {
    const grid = document.getElementById('foodGrid');
    const empty = document.getElementById('emptyState');
    const counter = document.getElementById('resultCounter');
    if (!grid) return;

    const list = getFilteredRestaurants();
    if (counter) {
      counter.textContent = `Hiển thị ${list.length} / ${state.restaurants.length} quán ăn`;
    }

    if (!list.length) {
      grid.innerHTML = '';
      if (empty) empty.hidden = false;
      updateCarouselArrows();
      return;
    }

    if (empty) empty.hidden = true;
    grid.innerHTML = list.map(item => `
      <article class="food-card">
        <div class="food-card-media">
          <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" loading="lazy">
          <span class="verified-stamp">✓ The Foodiez Verified</span>
          <span class="price-badge">${escapeHtml(item.price_range)}</span>
        </div>
        <div class="food-card-body">
          <div class="badge-row">${renderBadges(item.badges, true)}</div>
          <h3 class="food-card-title" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</h3>
          <div class="food-card-meta">
            <span title="${escapeHtml(item.address)}">📍 ${escapeHtml(item.address)}</span>
            <span>🏫 Gần: <strong>${escapeHtml(item.areas)}</strong> · 🕒 ${escapeHtml(item.open_hours)}</span>
          </div>
          <div class="peak-pill">⚠️ Cao điểm: ${escapeHtml(item.peak_hours || 'Chưa cập nhật')}</div>
          <p class="food-card-excerpt">${escapeHtml(item.strengths)}</p>
          <div class="food-card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-open-restaurant="${item.id}">
              Xem chi tiết
            </button>
            <a href="${escapeHtml(item.map_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm" aria-label="Mở Google Maps tới ${escapeHtml(item.name)}">
              Maps 🗺️
            </a>
          </div>
        </div>
      </article>
    `).join('');

    grid.scrollLeft = 0;
    requestAnimationFrame(updateCarouselArrows);
  }

  // ================= HORIZONTAL CAROUSEL ARROWS =================
  function updateCarouselArrows() {
    const grid = document.getElementById('foodGrid');
    const prevBtn = document.getElementById('foodPrevBtn');
    const nextBtn = document.getElementById('foodNextBtn');
    if (!grid || !prevBtn || !nextBtn) return;

    const hasOverflow = grid.scrollWidth > grid.clientWidth + 6;
    if (!hasOverflow) {
      prevBtn.hidden = true;
      nextBtn.hidden = true;
      return;
    }

    prevBtn.hidden = grid.scrollLeft <= 8;
    nextBtn.hidden = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 8;
  }

  function scrollFoodCarousel(direction) {
    const grid = document.getElementById('foodGrid');
    if (!grid) return;
    const firstCard = grid.querySelector('.food-card');
    const cardStep = firstCard ? (firstCard.offsetWidth + 18) : 280;
    const step = window.innerWidth >= 960 ? cardStep * 2 : cardStep;
    grid.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  // ================= DETAIL MODAL =================
  function openRestaurantModal(id) {
    const item = state.restaurants.find(r => Number(r.id) === Number(id));
    if (!item) return;

    const modal = document.getElementById('restaurantModal');
    if (!modal) return;

    document.getElementById('modalImage').src = item.image_url;
    document.getElementById('modalImage').alt = item.name;
    document.getElementById('modalBadges').innerHTML = renderBadges(item.badges);
    document.getElementById('modalTitle').textContent = item.name;
    document.getElementById('modalAddress').textContent = '📍 ' + item.address;
    document.getElementById('modalPrice').textContent = item.price_range;
    document.getElementById('modalHours').textContent = item.open_hours;
    document.getElementById('modalHygiene').textContent = item.hygiene;
    document.getElementById('modalAreas').textContent = item.areas;
    document.getElementById('modalDish').textContent = item.featured_dish;
    document.getElementById('modalPeak').textContent = item.peak_hours || 'Khá ổn định trong ngày';
    document.getElementById('modalStrengths').textContent = item.strengths;
    document.getElementById('modalWeaknesses').textContent = item.weaknesses;
    document.getElementById('modalMapBtn').href = item.map_url;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeRestaurantModal() {
    const modal = document.getElementById('restaurantModal');
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  // ================= REVIEWS =================
  function renderReviews() {
    const grid = document.getElementById('reviewsGrid');
    if (!grid) return;

    grid.innerHTML = state.reviews.map(rev => {
      const stars = '★'.repeat(Math.max(1, Math.min(5, Number(rev.rating) || 5)));
      const initials = String(rev.reviewer_name || 'SV')
        .trim()
        .split(' ')
        .slice(-2)
        .map(w => w[0] || '')
        .join('')
        .toUpperCase();

      return `
        <article class="review-card">
          <div class="review-stars" aria-label="${rev.rating} trên 5 sao">${stars}</div>
          <p class="review-quote">"${escapeHtml(rev.comment)}"</p>
          <div class="review-author">
            <div class="author-avatar">${escapeHtml(initials)}</div>
            <div>
              <strong>${escapeHtml(rev.reviewer_name)}</strong>
              <span>${escapeHtml(rev.cohort || 'Sinh viên VNU')}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // ================= RESET FILTERS =================
  function resetAllFilters() {
    state.search = '';
    state.budget = 'all';
    state.area = 'all';
    state.utility = 'all';
    state.mood = null;

    document.getElementById('searchInput').value = '';
    document.getElementById('heroSearchInput').value = '';
    document.getElementById('budgetFilter').value = 'all';
    document.getElementById('areaFilter').value = 'all';
    document.getElementById('utilityFilter').value = 'all';
    document.querySelectorAll('.mood-btn, .tag-pill').forEach(b => b.classList.remove('active'));
    renderFoodGrid();
  }

  // ================= BIND EVENTS =================
  function bindEvents() {
    // Mobile Menu
    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener('click', () => {
        const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
        menuBtn.setAttribute('aria-expanded', String(!expanded));
        mobileNav.hidden = expanded;
      });
      mobileNav.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
          mobileNav.hidden = true;
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Hero Search
    const heroForm = document.getElementById('heroSearchForm');
    if (heroForm) {
      heroForm.addEventListener('submit', e => {
        e.preventDefault();
        const val = document.getElementById('heroSearchInput').value;
        state.search = val;
        document.getElementById('searchInput').value = val;
        renderFoodGrid();
        document.getElementById('directory').scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Hero Quick Tags
    document.querySelectorAll('[data-quick-tag]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tag = btn.dataset.quickTag;
        resetAllFilters();
        btn.classList.add('active');
        if (tag === 'duoi-30k') {
          state.budget = '25to35';
          document.getElementById('budgetFilter').value = '25to35';
        } else if (tag === 'ngo-130') {
          state.area = 'Ngõ 130 Xuân Thủy';
          document.getElementById('areaFilter').value = 'Ngõ 130 Xuân Thủy';
        } else {
          state.utility = tag;
          const sel = document.getElementById('utilityFilter');
          if ([...sel.options].some(o => o.value === tag)) sel.value = tag;
        }
        renderFoodGrid();
        document.getElementById('directory').scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Mood Buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mood = btn.dataset.mood;
        const already = state.mood === mood;
        document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
        state.mood = already ? null : mood;
        if (!already) btn.classList.add('active');
        renderFoodGrid();
      });
    });

    // Smart Filter Controls
    document.getElementById('searchInput').addEventListener('input', e => {
      state.search = e.target.value;
      renderFoodGrid();
    });
    document.getElementById('budgetFilter').addEventListener('change', e => {
      state.budget = e.target.value;
      renderFoodGrid();
    });
    document.getElementById('areaFilter').addEventListener('change', e => {
      state.area = e.target.value;
      renderFoodGrid();
    });
    document.getElementById('utilityFilter').addEventListener('change', e => {
      state.utility = e.target.value;
      renderFoodGrid();
    });

    document.getElementById('resetFiltersBtn').addEventListener('click', resetAllFilters);
    document.getElementById('emptyResetBtn').addEventListener('click', resetAllFilters);

    // Carousel Arrows & Scroll Sync
    const foodGridEl = document.getElementById('foodGrid');
    const prevBtn = document.getElementById('foodPrevBtn');
    const nextBtn = document.getElementById('foodNextBtn');
    if (foodGridEl) {
      foodGridEl.addEventListener('scroll', updateCarouselArrows, { passive: true });
    }
    if (prevBtn) prevBtn.addEventListener('click', () => scrollFoodCarousel(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => scrollFoodCarousel(1));
    window.addEventListener('resize', updateCarouselArrows);

    // Delegated clicks for modal & content hub quick links
    document.addEventListener('click', e => {
      const openBtn = e.target.closest('[data-open-restaurant]');
      if (openBtn) {
        openRestaurantModal(openBtn.dataset.openRestaurant);
        return;
      }

      const areaBtn = e.target.closest('[data-filter-area]');
      if (areaBtn) {
        resetAllFilters();
        state.area = areaBtn.dataset.filterArea;
        document.getElementById('areaFilter').value = state.area;
        renderFoodGrid();
        document.getElementById('directory').scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const utilBtn = e.target.closest('[data-filter-utility]');
      if (utilBtn) {
        resetAllFilters();
        state.utility = utilBtn.dataset.filterUtility;
        document.getElementById('utilityFilter').value = state.utility;
        renderFoodGrid();
        document.getElementById('directory').scrollIntoView({ behavior: 'smooth' });
      }
    });

    // Modal Close
    document.getElementById('modalCloseBtn').addEventListener('click', closeRestaurantModal);
    document.getElementById('restaurantModal').addEventListener('click', e => {
      if (e.target.id === 'restaurantModal') closeRestaurantModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeRestaurantModal();
    });

    // Content Hub Tabs
    document.querySelectorAll('.hub-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.hubTab;
        document.querySelectorAll('.hub-tab').forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        document.getElementById('panel-challenge30k').hidden = target !== 'challenge30k';
        document.getElementById('panel-alleyGuide').hidden = target !== 'alleyGuide';
      });
    });

    // Toggle Review Form
    const toggleReviewBtn = document.getElementById('toggleReviewFormBtn');
    const reviewForm = document.getElementById('reviewForm');
    const cancelReviewBtn = document.getElementById('cancelReviewBtn');
    if (toggleReviewBtn && reviewForm) {
      toggleReviewBtn.addEventListener('click', () => {
        reviewForm.hidden = !reviewForm.hidden;
      });
    }
    if (cancelReviewBtn && reviewForm) {
      cancelReviewBtn.addEventListener('click', () => {
        reviewForm.hidden = true;
      });
    }

    // Submit Review Form
    if (reviewForm) {
      reviewForm.addEventListener('submit', async e => {
        e.preventDefault();
        const payload = {
          action: 'add_review',
          reviewer_name: document.getElementById('reviewerName').value.trim(),
          cohort: document.getElementById('reviewerCohort').value.trim(),
          rating: Number(document.getElementById('reviewerRating').value) || 5,
          comment: document.getElementById('reviewerComment').value.trim()
        };

        if (!payload.reviewer_name || !payload.comment) {
          window.showToast('Vui lòng nhập đầy đủ họ tên và cảm nhận của bạn!', 'error');
          return;
        }

        try {
          const res = await window.SheetsDB.postRecord(payload);
          state.reviews.unshift(payload);
          renderReviews();
          reviewForm.reset();
          reviewForm.hidden = true;
          window.showToast(res.demo ? 'Cảm ơn đánh giá của bạn! (Đang ở chế độ Demo)' : 'Đã lưu đánh giá của bạn lên Google Sheets! 🎉', 'success');
        } catch (err) {
          window.showToast('Có lỗi khi gửi đánh giá: ' + err.message, 'error');
        }
      });
    }

    // Community Form Tabs
    document.querySelectorAll('.form-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.formMode;
        document.querySelectorAll('.form-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const isEvent = mode === 'register_event';
        document.getElementById('formActionType').value = mode;
        document.getElementById('eventActivityField').hidden = !isEvent;
        document.getElementById('suggestPlaceFields').hidden = isEvent;
        document.getElementById('formDetailsLabel').textContent = isEvent
          ? 'Lời nhắn / Món bạn muốn nhóm review thêm'
          : 'Địa chỉ cụ thể, khoảng giá & lý do đề xuất / báo cáo';
        document.getElementById('communitySubmitBtn').textContent = isEvent
          ? 'Xác nhận đăng ký & Nhận Voucher 🚀'
          : 'Gửi đóng góp lên Google Sheets 📍';
      });
    });

    // Submit Community Form
    const communityForm = document.getElementById('communityForm');
    if (communityForm) {
      communityForm.addEventListener('submit', async e => {
        e.preventDefault();
        const mode = document.getElementById('formActionType').value;
        const fullName = document.getElementById('userName').value.trim();
        const studentInfo = document.getElementById('userStudentInfo').value.trim();
        const contact = document.getElementById('userContact').value.trim();
        const details = document.getElementById('formDetails').value.trim();

        if (!fullName || !studentInfo || !contact) {
          window.showToast('Vui lòng điền đủ Họ tên, MSSV/Lớp và Email/SĐT!', 'error');
          return;
        }

        const isEvent = mode === 'register_event';
        const action = isEvent ? 'register_event' : document.getElementById('reportKind').value;
        const placeName = isEvent
          ? document.getElementById('eventActivity').value
          : document.getElementById('placeName').value.trim();

        if (!isEvent && !placeName) {
          window.showToast('Vui lòng nhập tên quán ăn bạn muốn mách/báo cáo!', 'error');
          return;
        }

        const btn = document.getElementById('communitySubmitBtn');
        const originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Đang gửi dữ liệu...';

        try {
          const res = await window.SheetsDB.postRecord({
            action,
            full_name: fullName,
            student_info: studentInfo,
            contact,
            place_name: placeName,
            details
          });
          communityForm.reset();
          window.showToast(
            res.demo
              ? 'Đăng ký thành công (Chế độ Demo — gắn link Apps Script để lưu vào Google Sheets)!'
              : 'Gửi thành công! Thông tin đã được lưu vào Google Sheets 🎉',
            'success'
          );
        } catch (err) {
          window.showToast('Gửi thất bại: ' + err.message, 'error');
        } finally {
          btn.disabled = false;
          btn.textContent = originalText;
        }
      });
    }
  }

  // ================= BOOTSTRAP =================
  async function init() {
    applyConfig();
    bindEvents();

    const db = await window.SheetsDB.loadDatabase();
    state.restaurants = db.restaurants;
    state.reviews = db.reviews;

    const badge = document.getElementById('dbStatusBadge');
    if (badge) {
      badge.textContent = db.source === 'local'
        ? '14 quán · Ready for Google Sheets'
        : 'Đồng bộ trực tiếp Google Sheets ✓';
    }

    renderFoodGrid();
    renderReviews();

    if (window.FoodWheel) window.FoodWheel.init(state.restaurants);
    if (window.FoodMap) window.FoodMap.init(state.restaurants);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
