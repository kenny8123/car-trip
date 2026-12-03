# 選車去旅行

第一人稱視角的選車網頁：左右切換四款車，每款車帶你去不同的地方，沿途有路邊景物、動物和「路邊小知識」，每個情景都有自己的背景音樂。按「選擇這台車」後，選車紀錄（日期時間、車款編號）會寫入 Google 試算表。

**立即試玩：** https://kenny8123.github.io/car-trip/

## 車款編號

| 編號 | 車款 | 目的地 | 路邊動物 |
|---|---|---|---|
| C01 | 牛車 | 田園小村 | 雞、小鴨 |
| C02 | 純電休旅車 | 霓虹城市夜遊 | 貓、小狗 |
| C03 | 超級跑車 | 日落海岸公路 | 海鷗、螃蟹 |
| C04 | 越野四驅車 | 沙漠綠洲探險 | 駱駝、蜥蜴 |

## 操作

- 換車：左右箭頭、鍵盤 ← →、手機左右滑動
- 選車：「選擇這台車」或 Enter
- 背景音樂：左上角「♪ 音樂」按鈕開關
- Web:Bit 體感：左上角「🎮 Web:Bit 體感」開啟後，網頁會跟著 Web:Bit 開發板的動作換車／出發

## 子分頁（網址直達）

每台車有四個子分頁，網址格式是 `#/車號/分頁`，貼上連結就會直接打開該位置（換車時會保留目前分頁）：

| 車款 | 🚗 駕駛 | 💡 小知識 | 🌳 路邊景物 | 🎞️ 動態圖 |
|---|---|---|---|---|
| C01 牛車 | [#/1/drive](https://kenny8123.github.io/car-trip/#/1/drive) | [#/1/facts](https://kenny8123.github.io/car-trip/#/1/facts) | [#/1/scenery](https://kenny8123.github.io/car-trip/#/1/scenery) | [#/1/gifs](https://kenny8123.github.io/car-trip/#/1/gifs) |
| C02 純電休旅車 | [#/2/drive](https://kenny8123.github.io/car-trip/#/2/drive) | [#/2/facts](https://kenny8123.github.io/car-trip/#/2/facts) | [#/2/scenery](https://kenny8123.github.io/car-trip/#/2/scenery) | [#/2/gifs](https://kenny8123.github.io/car-trip/#/2/gifs) |
| C03 超級跑車 | [#/3/drive](https://kenny8123.github.io/car-trip/#/3/drive) | [#/3/facts](https://kenny8123.github.io/car-trip/#/3/facts) | [#/3/scenery](https://kenny8123.github.io/car-trip/#/3/scenery) | [#/3/gifs](https://kenny8123.github.io/car-trip/#/3/gifs) |
| C04 越野四驅車 | [#/4/drive](https://kenny8123.github.io/car-trip/#/4/drive) | [#/4/facts](https://kenny8123.github.io/car-trip/#/4/facts) | [#/4/scenery](https://kenny8123.github.io/car-trip/#/4/scenery) | [#/4/gifs](https://kenny8123.github.io/car-trip/#/4/gifs) |

切換子分頁也會寫入 Google 試算表（例如「網頁・子分頁：小知識」）。

## 系統架構

```
 Web:Bit（九軸體感）──試算表積木──▶ Google 試算表 ◀──Apps Script──▶ 一頁式網頁（GitHub Pages）
```

| 部分 | 做甚麼 |
|---|---|
| Google 試算表「選車紀錄」 | 每個互動一列：A 日期時間｜B 車款編號｜C 互動 |
| Web:Bit（`webbit/選車去旅行-webbit.xml`） | 向右傾斜＝下一台、向左傾斜＝上一台、向前傾斜（或按 B）＝出發；放平才可做下一個動作。每次寫入後讀回「最後一列的號碼」n，矩陣 LED 捲動顯示 |
| Apps Script（`apps-script.gs`） | `?car=C02&action=…` 寫入一列並回傳列號；`?latest=1` 讀回最後一列 |
| 網頁（`index.html`） | 換車、選車都寫入試算表，畫面顯示「已寫入第 n 列」；開啟體感連線後每 2 秒讀最後一列，跟隨 Web:Bit |

### 找最新一筆
最新的紀錄永遠在最後一列。Web:Bit 矩陣 LED 和網頁都會顯示這一列的號碼 n，打開試算表直接看第 n 列即可。

### Web:Bit 積木四段
1. **開始**：車款編號清單 C01–C04、目前第 1 台、連接「選車紀錄」工作表
2. **按 B**：出發（選定）
3. **九軸體感偵測**：向右／向左／向前／放平 四種姿勢
4. **函式「記錄」**：寫入最後一列 → 讀取試算表 → n＝最後一列的號碼 → 矩陣捲動顯示 n

匯入方法：Web:Bit →「檔案」→「開啟」→ 選 `webbit/選車去旅行-webbit.xml`。

## GIF 動態素材

`gifs/` 資料夾內，每個情景都有：背景、車子（透明背景）、四個介紹物、兩隻動物（均附名稱）。

| 牛車 | 純電休旅車 | 超級跑車 | 越野四驅車 |
|---|---|---|---|
| ![](gifs/1-%E7%89%9B%E8%BB%8A/%E8%83%8C%E6%99%AF.gif) | ![](gifs/2-%E7%B4%94%E9%9B%BB%E4%BC%91%E6%97%85%E8%BB%8A/%E8%83%8C%E6%99%AF.gif) | ![](gifs/3-%E8%B6%85%E7%B4%9A%E8%B7%91%E8%BB%8A/%E8%83%8C%E6%99%AF.gif) | ![](gifs/4-%E8%B6%8A%E9%87%8E%E5%9B%9B%E9%A9%85%E8%BB%8A/%E8%83%8C%E6%99%AF.gif) |

## 檔案

- `index.html`：遊戲本身（單一檔案）
- `apps-script.gs`：寫入 Google 試算表的 Apps Script 程式碼
