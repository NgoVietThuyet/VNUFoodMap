/**
 * VNU FoodMap — Cấu hình trung tâm (The Foodiez - Nhóm 88)
 * Chỉ cần chỉnh sửa file này để gắn link Google Apps Script, đổi Video hoặc thông tin liên hệ.
 */
window.VNU_CONFIG = {
  // Dán URL Web App từ Google Apps Script (xem backend-sheets/HUONG_DAN_CAI_DAT.md)
  // Để trống '' để chạy mượt bằng dữ liệu dự phòng 14 quán ăn có sẵn.
  APPS_SCRIPT_URL: '',

  // Thời gian lưu cache trình duyệt (phút) giúp tải siêu nhanh trên 4G
  CACHE_TTL_MINUTES: 10,

  // Link nhúng video YouTube (đổi sang video Food Tour thật của nhóm khi quay xong)
  YOUTUBE_EMBED_URL: 'https://www.youtube.com/embed/ScMzIvxBSi4?rel=0',

  // Thông tin liên hệ hiển thị ở Footer (Tiêu chí #5)
  CONTACT: {
    phoneDisplay: '0988 123 488',
    phoneHref: 'tel:0988123488',
    email: 'thefoodiez.nhom88@ulis.vnu.edu.vn',
    fanpageDisplay: 'fb.com/VNUFoodMap.TheFoodiez',
    fanpageUrl: 'https://facebook.com',
    address: 'Số 2 Phạm Văn Đồng, Cầu Giấy, Hà Nội (Cổng A1 ULIS)'
  }
};
