# ⚡ 智慧家電全端系統
**Vue 3 + Vite + TypeScript | Node.js + Express + TypeScript | MySQL**

---

## 專案結構

```
smart-home/
├── database/
│   └── schema.sql           # MySQL Schema + 初始資料
├── backend/                 # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts  # MySQL 連線池
│   │   ├── controllers/
│   │   │   ├── dashboardController.ts
│   │   │   ├── deviceController.ts
│   │   │   ├── roomController.ts
│   │   │   └── sceneController.ts   # scenes + automations + alerts
│   │   ├── middleware/
│   │   │   └── errorHandler.ts
│   │   ├── routes/
│   │   │   └── index.ts     # 所有 RESTful 路由
│   │   ├── types/
│   │   │   └── index.ts     # 共用型別定義
│   │   └── index.ts         # 程式進入點
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
└── frontend/                # Vue 3 + Vite + TypeScript
    ├── src/
    │   ├── api/
    │   │   └── index.ts     # Axios API 封裝
    │   ├── assets/
    │   │   └── main.css     # 全域樣式 (深色主題)
    │   ├── components/
    │   │   ├── device/
    │   │   │   └── DeviceCard.vue
    │   │   └── layout/
    │   │       └── Sidebar.vue
    │   ├── router/
    │   │   └── index.ts
    │   ├── stores/
    │   │   └── deviceStore.ts  # Pinia Store
    │   ├── types/
    │   │   └── index.ts
    │   ├── views/
    │   │   ├── DashboardView.vue
    │   │   ├── DevicesView.vue
    │   │   ├── RoomsView.vue
    │   │   ├── ScenesView.vue
    │   │   ├── AutomationsView.vue
    │   │   └── AlertsView.vue
    │   ├── App.vue
    │   └── main.ts
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

---



## RESTful API 端點

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/api/dashboard` | 儀表板統計資料 |
| GET | `/api/device-types` | 設備類型列表 |
| GET/POST | `/api/rooms` | 房間列表 / 新增 |
| GET/PUT/DELETE | `/api/rooms/:id` | 房間詳情 / 更新 / 刪除 |
| GET/POST | `/api/devices` | 設備列表 (支援 query 過濾) / 新增 |
| GET/PUT/DELETE | `/api/devices/:id` | 設備詳情 / 更新 / 刪除 |
| PATCH | `/api/devices/:id/toggle` | 開關設備 |
| PATCH | `/api/devices/:id/settings` | 更新設備設定 |
| GET | `/api/devices/:id/logs` | 設備操作記錄 |
| GET/POST | `/api/scenes` | 場景列表 / 新增 |
| PUT/DELETE | `/api/scenes/:id` | 更新 / 刪除場景 |
| POST | `/api/scenes/:id/activate` | **啟動場景** |
| GET/POST | `/api/automations` | 自動化規則 |
| PUT/DELETE | `/api/automations/:id` | 更新 / 刪除規則 |
| GET | `/api/alerts` | 通知列表 |
| PATCH | `/api/alerts/:id/read` | 標記已讀 (`all` 全部標記) |
| DELETE | `/api/alerts/:id` | 刪除通知 |


##  資料庫結構

| 資料表 | 說明 |
|--------|------|
| `rooms` | 房間 (名稱、圖示、樓層) |
| `device_types` | 設備類型 (分類、功能清單) |
| `devices` | 設備 (狀態、設定 JSON) |
| `device_logs` | 操作歷史記錄 |
| `scenes` | 場景 (動作組合 JSON) |
| `automations` | 自動化規則 (觸發條件 JSON) |
| `energy_logs` | 能源用量記錄 |
| `alerts` | 系統通知 |

---

## 技術棧

**後端**
- Node.js + Express 4
- TypeScript 5
- mysql2 (連線池)
- helmet + cors + compression

**前端**
- Vue 3 (Composition API + `<script setup>`)
- Vite 5
- TypeScript 5
- Vue Router 4
- Pinia (狀態管理)
- Axios (HTTP 客戶端)
- @vueuse/core