// 產生 Web:Bit 積木檔：選車去旅行（九軸體感＋Google 試算表）
// 用法：node webbit-選車/build-xml.cjs → 輸出 選車去旅行-webbit.xml（Web:Bit：檔案 → 開啟）
const fs = require('fs'), path = require('path');

/* ---------- 小工具：把積木寫成 XML ---------- */
const NX   = n => n ? `<next>${n}</next>` : '';
const NOTE = t => `<comment pinned="true" h="70" w="260">${t}</comment>`;          // 積木上的說明
const TXT  = s => `<block type="text"><field name="TEXT">${s}</field></block>`;
const NUM  = n => `<block type="math_number"><field name="NUM">${n}</field></block>`;
const GET  = v => `<block type="variables_get"><field name="VAR" id="${v}"></field></block>`;
const SET  = (v, val, n) => `<block type="variables_set"><field name="VAR" id="${v}"></field><value name="VALUE">${val}</value>${NX(n)}</block>`;
const ADD  = (v, d, n) => `<block type="math_change"><field name="VAR" id="${v}"></field><value name="DELTA">${NUM(d)}</value>${NX(n)}</block>`;
const CMP  = (op, a, b) => `<block type="logic_compare"><field name="OP">${op}</field><value name="A">${a}</value><value name="B">${b}</value></block>`;
const IF   = (c, body, n) => `<block type="controls_if"><value name="IF0">${c}</value><statement name="DO0">${body}</statement>${NX(n)}</block>`;
const CALL = (f, n) => `<block type="procedures_callnoreturn"><mutation name="${f}"></mutation>${NX(n)}</block>`;
const COLOR = c => `<block type="colour_picker"><field name="COLOUR">${c}</field></block>`;
const SHOW_NO  = n => `<block type="bit_matrix_character"><value name="char_">${GET('car')}</value><value name="color_">${COLOR('#ffcc00')}</value>${NX(n)}</block>`;
const SHOW_PIC = (pic, c, n) => `<block type="bit_matrix_color_output"><value name="color_input"><block type="bit_matrix_emoji"><field name="emoji">${pic}</field><value name="color_input">${COLOR(c)}</value></block></value>${NX(n)}</block>`;
const SCROLL   = (v, n) => `<block type="bit_matrix_string_once"><value name="str_">${v}</value><value name="color_">${COLOR('#ff66cc')}</value>${NX(n)}</block>`;
const TILT = (type, body, n, note = '') => `<block type="mpu9250_detected_type"><field name="type_">${type}</field>${note}<statement name="do_">${body}</statement>${NX(n)}</block>`;
const LOG  = (act, n) => SET('act', TXT(act), CALL('記錄', n));          // 設定「互動」→ 呼叫「記錄」
const chain = (...bs) => bs.reduceRight((acc, b) => acc ? b.replace(/<\/block>$/, '') + `<next>${acc}</next></block>` : b, '');

const PIC = { left: '0010001000111110100000100', right: '0010000010111110001000100', smile: '0000001010000001000101110' };
const READY = CMP('EQ', GET('tilt'), NUM(0));                            // 已回正，才接受下一個動作

/* ---------- ① 開始：資料、連接試算表 ---------- */
const sheetInit = `<block type="sheet_init"><value name="sheetUrl">${TXT('https://docs.google.com/spreadsheets/d/1qp3X-chxnay-yPyFBTWZuiDHruAnLAvhqWNgadPSRMA/edit')}</value><value name="sheetName">${TXT('選車紀錄')}</value>`;
const codes = `<block type="lists_create_with"><mutation items="4"></mutation>${['C01','C02','C03','C04'].map((c,i)=>`<value name="ADD${i}">${TXT(c)}</value>`).join('')}</block>`;

/* ---------- ③ 九軸體感：四種姿勢 ---------- */
const right = TILT('forward_pitch_right',
  IF(READY, SET('tilt', NUM(1), ADD('car', 1, IF(CMP('GT', GET('car'), NUM(4)), SET('car', NUM(1)),
    SHOW_PIC(PIC.right, '#33ccff', LOG('Web:Bit 向右傾斜・換車')))))), '',
  NOTE('向右傾斜：下一台（4 之後回到 1）'));
const left = TILT('forward_pitch_left',
  IF(READY, SET('tilt', NUM(1), ADD('car', -1, IF(CMP('LT', GET('car'), NUM(1)), SET('car', NUM(4)),
    SHOW_PIC(PIC.left, '#33ccff', LOG('Web:Bit 向左傾斜・換車')))))), '',
  NOTE('向左傾斜：上一台（1 之前回到 4）'));
const forward = TILT('row_forward',
  IF(READY, SET('tilt', NUM(1), SHOW_PIC(PIC.smile, '#00ff66', LOG('Web:Bit 向前傾斜・出發（選定）')))), '',
  NOTE('向前傾斜：踩油門出發＝選定這台車'));
const level = TILT('face_front',
  IF(CMP('EQ', GET('tilt'), NUM(1)), SET('tilt', NUM(0), SHOW_NO())), '',
  NOTE('放平：回正，矩陣顯示車款號碼，可做下一個動作'));
const motion = `<block type="mpu9250_detected">${NOTE('③ 九軸體感偵測：不停檢查開發板姿勢')}<statement name="do_">${chain(right, left, forward, level)}</statement></block>`;

/* ---------- ② 按鈕 B：備用的「出發」 ---------- */
const btnB = `<block type="bit_button_event"><field name="var_">_bit_btnB_</field><field name="event_">pressed</field>${NOTE('② 按 B：也可以出發（選定）')}<statement name="do_">${SHOW_PIC(PIC.smile, '#00ff66', LOG('Web:Bit 按 B 鍵・出發（選定）'))}</statement>${NX(motion)}</block>`;

const start = SET('code', codes, SET('car', NUM(1), SET('tilt', NUM(0),
  sheetInit + NX(SHOW_NO(LOG('Web:Bit 開始體驗', btnB))) + '</block>')));
const board = `<block type="board" x="20" y="20"><field name="profile_">webbit</field><field name="type_">bit</field>${NOTE('① 開始：車款編號清單、目前第 1 台、連接「選車紀錄」工作表')}<statement name="callbacks_">${start}</statement></block>`;

/* ---------- ④ 函式「記錄」：寫入最後一列，再讀回列號 n ---------- */
const now = `<block type="text_join"><mutation items="3"></mutation><value name="ADD0"><block type="getdate"><field name="date_">ymd</field></block></value><value name="ADD1">${TXT(' ')}</value><value name="ADD2"><block type="gettime"><field name="time_">hms</field></block></value></block>`;
const carCode = `<block type="lists_getIndex"><mutation statement="false" at="true"></mutation><field name="MODE">GET</field><field name="WHERE">FROM_START</field><value name="VALUE">${GET('code')}</value><value name="AT">${GET('car')}</value></block>`;
const write = `<block type="sheet_write_easy"><mutation items="3"></mutation><field name="type">last</field><value name="data_0">${now}</value><value name="data_1">${carCode}</value><value name="data_2">${GET('act')}</value>`;
const lastRow = `<block type="sheet_read_data_last"><field name="type">lastRow</field></block>`;
const record = `<block type="procedures_defnoreturn" x="720" y="20"><field name="NAME">記錄</field>${NOTE('④ 記錄：A 日期時間｜B 車款編號｜C 互動 → 寫入最後一列；再讀回最後一列號碼 n，矩陣捲動顯示，方便在試算表找到這一行')}<statement name="STACK">${
  write + NX(`<block type="sheet_read">` + NX(SET('n', lastRow, SCROLL(GET('n')))) + '</block>') + '</block>'
}</statement></block>`;

const xml = `<xml xmlns="https://developers.google.com/blockly/xml"><variables>`
  + `<variable id="car">車款</variable><variable id="code">編號</variable><variable id="tilt">已傾斜</variable>`
  + `<variable id="act">互動</variable><variable id="n">n</variable></variables>${board}${record}</xml>`;

if (typeof module !== 'undefined' && require.main === module) {
  const out = path.join(__dirname, '選車去旅行-webbit.xml');
  fs.writeFileSync(out, xml);
  console.log('saved', out, xml.length);
}
module.exports = xml;
