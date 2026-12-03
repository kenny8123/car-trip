/**
 * 選車去旅行：把選車紀錄寫入 Google 試算表
 * 試算表只有兩個欄位：A 欄「日期時間」、B 欄「車款編號」
 *
 * 車款編號：
 *   C01 = 牛車（田園小村）
 *   C02 = 純電休旅車（霓虹城市夜遊）
 *   C03 = 超級跑車（日落海岸公路）
 *   C04 = 越野四驅車（沙漠綠洲探險）
 *
 * 用法：在 Google 試算表 →「擴充功能」→「Apps Script」，把這整段貼上，然後部署成「網頁應用程式」。
 */
const SHEET_NAME = '選車紀錄';
const HEADERS = ['日期時間', '車款編號'];
const CAR_CODES = ['C01', 'C02', 'C03', 'C04'];   // 只接受這四個編號
const TIME_ZONE = 'Asia/Macau';

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#ffd166');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 180);
  }
  return sheet;
}

// 網頁按「選擇這台車」時會呼叫這裏，例如送來 {"car":"C02"}
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const code = String(data.car || '').toUpperCase();
    if (CAR_CODES.indexOf(code) === -1) throw new Error('未知的車款編號：' + code);
    // 時間由 Google 伺服器記錄（澳門時間），不會受玩家電腦時鐘影響
    const time = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
    getSheet_().appendRow([time, code]);
    return reply_({ ok: true, time: time, car: code });
  } catch (err) {
    return reply_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// 用瀏覽器直接打開部署網址時會看到這句，用來確認部署成功
function doGet() {
  getSheet_();
  return ContentService.createTextOutput('選車紀錄服務運作正常');
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
