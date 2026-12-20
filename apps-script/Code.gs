/**
 * MienTay Lodge – Google Apps Script cho web https://mientaylodge.github.io
 * - Lưu yêu cầu đặt dịch vụ vào tab DatCho và gửi email báo cho Lodge.
 * - Cho web đọc nội dung: CaiDat, BangGia, UuDai, DanhGia.
 * Cách dùng: dán toàn bộ file này vào Tiện ích > Apps Script, chạy hàm khoiTao một lần,
 * rồi Triển khai > Tùy chọn triển khai mới > Ứng dụng web (Bất kỳ ai). Dán URL vào web.
 */

var TABS = {
  CaiDat:  ['khoa', 'giatri', 'ghichu'],
  BangGia: ['nhom', 'muc', 'gia', 'ghichu', 'muc_en', 'hien'],
  UuDai:   ['tieude', 'mota', 'hethan', 'tieude_en', 'mota_en', 'hien'],
  DanhGia: ['ten', 'sao', 'noidung', 'nguon', 'ngay', 'hien'],
  DatCho:  ['thoigian', 'ten', 'sodienthoai', 'dichvu', 'ngayden', 'ngayve', 'gio', 'sokhach', 'ngonngu', 'ghichu', 'trangthai']
};

/** Chạy 1 lần để tạo các tab và dòng tiêu đề. Không xóa dữ liệu đã có. */
function khoiTao() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(TABS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(TABS[name]);
      sh.getRange(1, 1, 1, TABS[name].length).setFontWeight('bold').setBackground('#1c3d21').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
  });
  var cd = ss.getSheetByName('CaiDat');
  if (cd.getLastRow() === 1) {
    cd.appendRow(['email_nhan_don', 'mientaylodge@gmail.com', 'Email nhận báo khi có khách đặt (nhiều email cách nhau dấu phẩy)']);
    cd.appendRow(['gio_mo_cua', '07:00 – 22:00, tất cả các ngày', 'Hiện ở phần Liên hệ']);
    cd.appendRow(['gio_mo_cua_en', '07:00 – 22:00, every day', 'Bản tiếng Anh']);
  }
  SpreadsheetApp.getUi().alert('Đã tạo xong các tab. Bước tiếp theo: Triển khai > Tùy chọn triển khai mới > Ứng dụng web.');
}

function rows_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  var v = sh.getDataRange().getDisplayValues(), head = v.shift();
  return v.map(function (r) {
    var o = {};
    head.forEach(function (h, i) { o[h] = String(r[i] || '').trim(); });
    return o;
  }).filter(function (o) {
    var hien = (o.hien || '').toLowerCase();
    return hien !== 'khong' && hien !== 'không' && hien !== 'no' && Object.keys(o).some(function (k) { return o[k]; });
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Web đọc nội dung */
function doGet() {
  var cd = {};
  rows_('CaiDat').forEach(function (r) { if (r.khoa && r.khoa !== 'email_nhan_don') cd[r.khoa] = r.giatri; });
  var today = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
  var uudai = rows_('UuDai').filter(function (r) {
    if (!r.hethan) return true;
    var d = r.hethan.split('/'); // dd/mm/yyyy
    var iso = d.length === 3 ? d[2] + '-' + ('0' + d[1]).slice(-2) + '-' + ('0' + d[0]).slice(-2) : r.hethan;
    return iso >= today;
  });
  return json_({ ok: true, caidat: cd, banggia: rows_('BangGia'), uudai: uudai, danhgia: rows_('DanhGia') });
}

/** Web gửi yêu cầu đặt dịch vụ */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse(e.postData.contents || '{}');
    if (d.website) return json_({ ok: true }); // ô bẫy chống spam
    if (!d.ten || !d.sodienthoai) return json_({ ok: false, error: 'thieu_thong_tin' });
    var clip = function (s) { return String(s || '').slice(0, 300); };
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName('DatCho');
    var row = [new Date(), clip(d.ten), "'" + clip(d.sodienthoai), clip(d.dichvu), clip(d.ngayden), clip(d.ngayve), clip(d.gio), clip(d.sokhach), clip(d.ngonngu), clip(d.ghichu), 'Mới'];
    sh.appendRow(row);

    var to = '';
    rows_('CaiDat').forEach(function (r) { if (r.khoa === 'email_nhan_don') to = r.giatri; });
    if (to) {
      var body = 'Có yêu cầu đặt dịch vụ mới từ web MienTay Lodge:\n\n' +
        'Tên: ' + row[1] + '\nSố điện thoại: ' + clip(d.sodienthoai) + '\nDịch vụ: ' + row[3] +
        '\nNgày đến: ' + row[4] + (row[5] ? '\nNgày về: ' + row[5] : '') + '\nGiờ dự kiến: ' + row[6] +
        '\nSố khách: ' + row[7] + '\nNgôn ngữ khách dùng: ' + row[8] + (row[9] ? '\nGhi chú: ' + row[9] : '') +
        '\n\nXem tất cả tại: ' + ss.getUrl();
      MailApp.sendEmail(to, 'Đặt chỗ mới: ' + row[1] + ' – ' + row[4], body);
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
