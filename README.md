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

## API 文件摘要

## AI 工具使用說明
前端:
使用OpenAI ChatGPT
- 提供 HTML、CSS 網頁結構、商品展示及響應式網頁設計建議。
- 協助建立 Mock Data 與 API Fallback 機制，以利後端尚未完成時進行前端測試。
- 協助分析程式執行錯誤、資料格式不一致及頁面顯示問題。
開發過程中透過瀏覽器 DevTools、Console、Mock Data 及實際頁面操作進行程式測試，確認資料讀取、功能操作及頁面顯示是否符合預期。  

後端:

資料庫:  
使用Gemini Notebook (NotebookLM)協助以下事項：
- 協助設計seed.js資料庫初始化程式：包含username與_id的對照表，以及查無作者時自動歸類至UnknownUser的防呆機制。
- 假資料生成：產生多組帳號、密碼，以及遊戲簡介，確保資料的完整度。
使用 VS Code 內建的 Copilot 協助解決將 main 分支合併至 backend 分支時的衝突，並重新admin頁面。
資料庫:
