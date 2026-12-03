/**
 * 選車去旅行：把所有互動紀錄寫入 Google 試算表
 * 欄位：A「日期時間」、B「車款編號」、C「互動」（例如：網頁・換車、Web:Bit 向右傾斜・換車、出發（選定））
 *
 * 車款編號：
 *   C01 = 牛車（田園小村）
 *   C02 = 純電休旅車（霓虹城市夜遊）
 *   C03 = 超級跑車（日落海岸公路）
 *   C04 = 越野四驅車（沙漠綠洲探險）
 *
 * 三條路：
 *   1) 網頁 POST {"car":"C02","action":"網頁・換車"} → 寫入一行
 *   2) 網址 ?car=C02&action=… → 寫入一行
 *   3) 網址 ?latest=1 → 讀回最後一行（網頁用來跟隨 Web:Bit 的九軸動作）
 * Web:Bit 用自己的「Google 試算表」積木直接寫入同一張工作表。
 */
const SHEET_NAME = '選車紀錄';
const HEADERS = ['日期時間', '車款編號', '互動'];
const CAR_CODES = ['C01', 'C02', 'C03', 'C04'];   // 只接受這四個編號
const TIME_ZONE = 'Asia/Macau';

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  // 確保標題列有三欄（舊表只有兩欄時自動補上「互動」）
  const head = sheet.getRange(1, 1, 1, HEADERS.length);
  if (head.getValues()[0].join('|') !== HEADERS.join('|')) {
    head.setValues([HEADERS]);
  }
  head.setFontWeight('bold').setBackground('#ffd166');
  sheet.setFrozenRows(1);
  return sheet;
}

// 寫入一行紀錄（網頁共用）
function record_(car, action) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const code = String(car || '').trim().toUpperCase();
    if (CAR_CODES.indexOf(code) === -1) throw new Error('未知的車款編號：' + code);
    const act = String(action || '出發（選定）').slice(0, 60);
    // 時間由 Google 伺服器記錄（澳門時間），不會受玩家電腦時鐘影響
    const time = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
    const sheet = getSheet_();
    sheet.appendRow([time, code, act]);
    // 回傳最後一列的號碼，方便在試算表找到最新一筆
    return { ok: true, row: sheet.getLastRow(), time: time, car: code, action: act };
  } catch (err) {
    return { ok: false, error: String(err) };
  } finally {
    lock.releaseLock();
  }
}

// 讀最後一行（網頁跟隨 Web:Bit 用）
function latest_() {
  const sheet = getSheet_();
  const last = sheet.getLastRow();
  if (last < 2) return { ok: true, row: 0 };
  const v = sheet.getRange(last, 1, 1, 3).getDisplayValues()[0];
  return { ok: true, row: last, time: v[0], car: v[1], action: v[2] };
}

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  return reply_(record_(data.car, data.action));
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.latest) return reply_(latest_());
  if (p.car) return reply_(record_(p.car, p.action));
  getSheet_();
  return ContentService.createTextOutput('選車紀錄服務運作正常');
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
