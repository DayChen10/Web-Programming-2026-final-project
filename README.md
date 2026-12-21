# 專案名稱
期末專案：互動式全端 Web 應用程式開發 

## 專案簡介

本次網頁設計專案為”Shtem線上遊戲商店”，本專案包含商店主頁面，遊戲介紹與購買頁面，登入以及註冊功能，本地儲存購物車，以及管理員頁面使遊戲作者有刪除/更改上架遊戲內容之功能

## 系統架構
前端:
前端網頁程式與javascript，api request整合於api.js用於對接後端
![前端架構](/assets/frontend_structure.png)
此圖使用draw.io製作

資料庫:  
使用MongoDB Atlas雲端資料庫搭配Mongoose進行資料建模與管理。
- User Schema (models/userSchema.js)：儲存使用者帳號(username，設定為unique)、密碼(password)及是否具有管理員權限(admin，以布林值儲存，預設為false)。
- Game Schema (models/gameSchema.js)：儲存遊戲名稱(name)、封面圖片路徑(image)、價格(price)、簡介(description)，作者(author，儲存ObjectId(ref: User)建立與使用者集合的相依關聯)。
- 資料庫初始化 (seed.js)：透過在終端輸入npm run seed指令自動重設與寫入資料。匯入時會自動將遊戲的作者名稱轉換為對應使用者的_id；若找不到對應作者，則自動歸類至 UnknownUser（用於接管無主遊戲的管理員帳號）。

後端:
使用 Node.js 與 Express 提供前端網頁及 REST API。使用者登入後會透過簽章的 HTTP-only Cookie 維持工作階段；遊戲管理功能僅限管理員使用。Mongoose 連接 MongoDB Atlas，Games 集合中的遊戲會參照 Users 集合中的作者。
*資料流程：前端 → Express API → Mongoose → MongoDB Atlas
## 環境設定與啟動步驟
- node app.js
## API 文件摘要
| Method | Endpoint | 前端函式 | 功能 | 權限 | 成功狀態 |
|---|---|---|---|---|---|
| GET | `/api/health` | — | 檢查後端及資料庫狀態 | 公開 | 200 |
| GET | `/api/games` | `getGame(id, "database")`（本地 ID 對應查詢）；首頁亦可直接取得列表 | 取得全部遊戲 | 公開 | 200 |
| GET | `/api/games/:id` | `getGame(id)`（資料庫 ID） | 取得指定遊戲 | 公開 | 200 |
| GET | `/api/author/games` | `getMyGames()` | 取得目前使用者所屬遊戲 | 已登入 | 200 |
| POST | `/api/games` | `createGame(data)` | 新增遊戲 | Admin | 201 |
| PATCH | `/api/games/:id` | `updateGame(id, data)` | 修改遊戲 | Admin 且為該遊戲作者 | 200 |
| DELETE | `/api/games/:id` | `deleteGame(id)` | 刪除遊戲 | Admin 且為該遊戲作者 | 204 |
| POST | `/api/user/register` | `register(username, password)` | 註冊並登入 | 公開 | 201 |
| POST | `/api/user/login` | `login(username, password)` | 登入 | 公開 | 200 |
| GET | `/api/auth/me` | `getCurrentUser()` | 取得目前登入使用者 | 已登入 | 200 |
| POST | `/api/user/logout` | `logout()` | 清除登入 Cookie | 公開 | 200 |

使用者（User）

註冊與登入的 Request Body：

```json
{
  "username": "TestUser",
  "password": "Example123"
}
```

註冊規則：Username 為 3–12 個英文字母或數字；Password 為 8–32 個字元，至少含一個大寫字母、小寫字母及數字。

登入成功 Response（註冊同樣回傳 message 與 user，並設定登入 Cookie）：

```json
{
  "message": "Login successful.",
  "user": {
    "id": "507f1f77bcf86cd799439012",
    "username": "TestUser",
    "admin": false
  }
}
```

`GET /api/auth/me` 直接回傳使用者物件，不含外層 `user`。未登入時 HTTP 401，前端 `getCurrentUser()` 會回傳 `null`。登出成功回傳 `{"message":"Logged out."}`。

遊戲（Game）

新增遊戲 Request Body：

```json
{
  "name": "Example Game",
  "image": "img/Game01.png",
  "price": 500,
  "description": "Game description"
}
```

新增時 name、price 為必要欄位（name 不可空白，price 為非負數字）；image、description 如有提供須為字串。PATCH 只須傳送要修改的欄位。作者由後端根據登入身分設定。

遊戲 Response 範例：

```json
{
  "id": "507f1f77bcf86cd799439011",
  "name": "Example Game",
  "image": "img/Game01.png",
  "price": 500,
  "description": "Game description",
  "author": "TestUser"
}
```

列表 API 回傳上述物件的陣列；單筆 GET、POST、PATCH 回傳單一物件；DELETE 成功回傳 HTTP 204，無 Response Body。

Health Check

`GET /api/health` 回傳 `{"status":"ok","database":"connected"}`；資料庫未連線時 database 為 disconnected，目前仍回傳 HTTP 200。


HTTP Status Codes

| Code | 說明 |
|---|---|
| 200 OK | 查詢、修改、登入或登出成功 |
| 201 Created | 新增遊戲或註冊成功 |
| 204 No Content | 刪除遊戲成功 |
| 400 Bad Request | 輸入資料、JSON 或 ID 格式錯誤 |
| 401 Unauthorized | 未登入、Session 無效或帳密不符 |
| 403 Forbidden | 不具 Admin 權限 |
| 404 Not Found | 找不到遊戲、非遊戲作者（修改／刪除）或 API 路徑不存在 |
| 409 Conflict | Username 已存在（重複鍵錯誤） |
| 500 Internal Server Error | 伺服器內部錯誤 |

錯誤回應通常為 `{"message":"Error message"}`。

## AI 工具使用說明
前端:
使用OpenAI ChatGPT
- 提供 HTML、CSS 網頁結構、商品展示及響應式網頁設計建議。
- 協助建立 Mock Data 與 API Fallback 機制，以利後端尚未完成時進行前端測試。
- 協助分析程式執行錯誤、資料格式不一致及頁面顯示問題。
開發過程中透過瀏覽器 DevTools、Console、Mock Data 及實際頁面操作進行程式測試，確認資料讀取、功能操作及頁面顯示是否符合預期。  

後端:
使用 VS Code 內建的 Copilot 協助解決將 main 分支合併至 backend 分支時的衝突，並重新admin頁面。
<br>
資料庫:  
使用Gemini Notebook (NotebookLM)協助以下事項：
- 協助設計seed.js資料庫初始化程式：包含username與_id的對照表，以及查無作者時自動歸類至UnknownUser的防呆機制。
- 假資料生成：產生多組帳號、密碼，以及遊戲簡介，確保資料的完整度。
使用 VS Code 內建的 Copilot 協助解決將 main 分支合併至 backend 分支時的衝突，並重新admin頁面。
