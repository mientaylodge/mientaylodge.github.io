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
  rows_('CaiDat').forEach(function (r) { if (r.khoa && !/^(email_|zalo_)/.test(r.khoa)) cd[r.khoa] = r.giatri; }); // không lộ email, mã Zalo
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

    var cfg = caiDat_();
    var to = cfg.email_nhan_don || '';
    var body = 'Có yêu cầu đặt dịch vụ mới từ web MienTay Lodge:\n\n' +
        'Tên: ' + row[1] + '\nSố điện thoại: ' + clip(d.sodienthoai) + '\nDịch vụ: ' + row[3] +
        '\nNgày đến: ' + row[4] + (row[5] ? '\nNgày về: ' + row[5] : '') + '\nGiờ dự kiến: ' + row[6] +
        '\nSố khách: ' + row[7] + '\nNgôn ngữ khách dùng: ' + row[8] + (row[9] ? '\nGhi chú: ' + row[9] : '') +
        '\n\nXem tất cả tại: ' + ss.getUrl();
    if (to) MailApp.sendEmail(to, 'Đặt chỗ mới: ' + row[1] + ' – ' + row[4], body);
    if (cfg.zalo_bot_token && cfg.zalo_chat_id) {
      try { zaloGui_(cfg, '🔔 CÓ KHÁCH ĐẶT PHÒNG / DỊCH VỤ\n\n' + body.split('\n\nXem tất cả')[0].replace(/^.*\n\n/, '') + '\n\nĐã gửi mail về ' + to); } catch (z) {}
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* ===== Báo đơn mới qua Zalo Bot (bot.zaloplatforms.com) =====
 * 1. Tạo bot tại bot.zaloplatforms.com, chép mã bot (dạng 123456:abcxyz).
 * 2. Tab CaiDat thêm dòng: khoa = zalo_bot_token, giatri = mã bot.
 * 3. Người nhận (A Nhiều) mở Zalo, tìm bot, nhắn cho bot một tin bất kỳ (ví dụ: xin chào).
 * 4. Trong Apps Script chọn hàm layZaloChatId rồi bấm Chạy: mã người nhận tự ghi vào CaiDat (zalo_chat_id)
 *    và bot gửi thử một tin.
 */
function caiDat_() {
  var o = {};
  rows_('CaiDat').forEach(function (r) { if (r.khoa) o[r.khoa] = r.giatri; });
  return o;
}
function zaloGui_(cfg, text) {
  var r = UrlFetchApp.fetch('https://bot-api.zaloplatforms.com/bot' + cfg.zalo_bot_token + '/sendMessage', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: cfg.zalo_chat_id, text: String(text).slice(0, 1990) })
  });
  return r.getContentText();
}
function layZaloChatId() {
  var cfg = caiDat_();
  if (!cfg.zalo_bot_token) throw new Error('Chưa có dòng zalo_bot_token trong tab CaiDat');
  var r = UrlFetchApp.fetch('https://bot-api.zaloplatforms.com/bot' + cfg.zalo_bot_token + '/getUpdates', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true, payload: JSON.stringify({ timeout: 30 })
  });
  var j = JSON.parse(r.getContentText() || '{}');
  var res = j.result ? (Array.isArray(j.result) ? j.result : [j.result]) : [];
  var id = '';
  res.forEach(function (u) { var m = u.message || u; if (m && m.chat && m.chat.id) id = m.chat.id; });
  if (!id) throw new Error('Chưa thấy tin nhắn nào. Hãy nhắn cho bot một tin rồi chạy lại. Phản hồi: ' + r.getContentText().slice(0, 300));
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('CaiDat');
  var v = sh.getDataRange().getValues(), done = false;
  for (var i = 1; i < v.length; i++) if (v[i][0] === 'zalo_chat_id') { sh.getRange(i + 1, 2).setValue(id); done = true; }
  if (!done) sh.appendRow(['zalo_chat_id', id, 'Mã Zalo người nhận báo đơn (tự điền)']);
  cfg.zalo_chat_id = id;
  Logger.log(zaloGui_(cfg, '✅ Đã kết nối! Từ giờ mỗi đơn đặt phòng trên web MienTay Lodge sẽ báo vào đây.'));
}
