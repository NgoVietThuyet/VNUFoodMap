/**
 * VNU FoodMap — Google Apps Script Backend (2-way Database for Google Sheets)
 * Nhóm 88 — The Foodiez (FLF 1007 - ĐHNN - ĐHQGHN)
 *
 * Cách triển khai:
 * 1. Mở Google Sheets -> Tiện ích mở rộng -> Apps Script
 * 2. Dán toàn bộ code này vào Code.gs -> Lưu (Ctrl+S)
 * 3. Chạy hàm setupSheets() 1 lần để tự tạo 3 tab: Restaurants, Registrations, Reviews
 * 4. Triển khai -> Triển khai mới -> Loại: Ứng dụng web
 *    - Thực thi với tư cách: Tôi
 *    - Ai có quyền truy cập: Bất kỳ ai (Anyone)
 * 5. Copy URL Web App dán vào file js/config.js (biến APPS_SCRIPT_URL)
 */

const SHEET_RESTAURANTS = 'Restaurants';
const SHEET_REGISTRATIONS = 'Registrations';
const SHEET_REVIEWS = 'Reviews';

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureSheet(ss, SHEET_RESTAURANTS, [
    'id', 'name', 'address', 'map_url', 'price_range', 'min_price', 'max_price',
    'areas', 'street_group', 'open_hours', 'strengths', 'weaknesses',
    'hygiene', 'peak_hours', 'tags', 'badges', 'image_url', 'lat', 'lng', 'featured_dish'
  ]);

  ensureSheet(ss, SHEET_REGISTRATIONS, [
    'timestamp', 'type', 'full_name', 'student_info', 'contact',
    'place_name', 'details', 'status'
  ]);

  ensureSheet(ss, SHEET_REVIEWS, [
    'timestamp', 'reviewer_name', 'cohort', 'rating', 'comment', 'approved'
  ]);
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function sheetToObjects(sheet) {
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(h => String(h).trim());
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row.every(cell => cell === '' || cell === null)) continue;
    const obj = {};
    headers.forEach((key, idx) => {
      obj[key] = row[idx];
    });
    rows.push(obj);
  }
  return rows;
}

/**
 * GET endpoint:
 * - ?action=all (mặc định): trả về danh sách quán + đánh giá đã duyệt + bảng vàng
 * - ?action=restaurants: chỉ trả về danh sách quán
 * - ?action=reviews: chỉ trả về đánh giá
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'all';

    if (action === 'restaurants') {
      const restaurants = sheetToObjects(ss.getSheetByName(SHEET_RESTAURANTS));
      return jsonResponse({ ok: true, restaurants: restaurants });
    }

    if (action === 'reviews') {
      const reviews = sheetToObjects(ss.getSheetByName(SHEET_REVIEWS))
        .filter(r => String(r.approved).toLowerCase() !== 'false');
      return jsonResponse({ ok: true, reviews: reviews });
    }

    const restaurants = sheetToObjects(ss.getSheetByName(SHEET_RESTAURANTS));
    const reviews = sheetToObjects(ss.getSheetByName(SHEET_REVIEWS))
      .filter(r => String(r.approved).toLowerCase() !== 'false');

    return jsonResponse({
      ok: true,
      updatedAt: new Date().toISOString(),
      restaurants: restaurants,
      reviews: reviews
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * POST endpoint:
 * Nhận JSON (hoặc text/plain JSON để tránh CORS preflight từ trình duyệt)
 * Hỗ trợ:
 * - action: "register_event" | "suggest_place" | "report_closed" -> ghi vào tab Registrations
 * - action: "add_review" -> ghi vào tab Reviews
 */
function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const action = data.action || 'suggest_place';
    const now = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss');

    if (action === 'add_review') {
      const reviewSheet = ensureSheet(ss, SHEET_REVIEWS, [
        'timestamp', 'reviewer_name', 'cohort', 'rating', 'comment', 'approved'
      ]);
      reviewSheet.appendRow([
        now,
        String(data.reviewer_name || 'Sinh viên VNU').trim(),
        String(data.cohort || 'ULIS').trim(),
        Number(data.rating) || 5,
        String(data.comment || '').trim(),
        'true'
      ]);
      return jsonResponse({ ok: true, message: 'Đã lưu đánh giá vào Google Sheets!' });
    }

    const regSheet = ensureSheet(ss, SHEET_REGISTRATIONS, [
      'timestamp', 'type', 'full_name', 'student_info', 'contact',
      'place_name', 'details', 'status'
    ]);

    regSheet.appendRow([
      now,
      action,
      String(data.full_name || '').trim(),
      String(data.student_info || '').trim(),
      String(data.contact || '').trim(),
      String(data.place_name || '').trim(),
      String(data.details || '').trim(),
      'Mới gửi'
    ]);

    return jsonResponse({ ok: true, message: 'Đã ghi nhận thông tin vào Google Sheets!' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}
