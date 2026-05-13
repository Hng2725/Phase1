# AI Agent API (BullMQ + Claude SDK + Redis)

Hệ thống AI Agent mạnh mẽ sử dụng cơ chế Plan-Execute-Verify, tích hợp hàng đợi (Queue) để xử lý các tác vụ AI nặng mà không làm treo hệ thống, kết hợp với Caching để tối ưu chi phí và hiệu năng.

## 🚀 Tính năng
- **Hàng đợi thông minh**: Sử dụng BullMQ để xử lý các yêu cầu AI ngầm.
- **Claude Tool Use**: Hỗ trợ AI tự động gọi các công cụ (như lấy thời tiết).
- **Caching**: Tự động lưu kết quả vào Redis để trả về ngay lập tức cho các câu hỏi trùng lặp.
- **ESM & TypeScript**: Sử dụng chuẩn module hiện đại và kiểm soát kiểu dữ liệu chặt chẽ.

## 🛠 Yêu cầu hệ thống
- Node.js v18+
- Docker (để chạy Redis)
- Anthropic API Key

## 📦 Cài đặt

1. **Clone project:**
   ```bash
   git clone <repository_url>
   cd ai-agent-api
   ```

2. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

3. **Cấu hình môi trường:**
   Tạo file `.env` tại thư mục gốc:
   ```env
   ANTHROPIC_API_KEY=your_api_key_here
   REDIS_URL=redis://localhost:6379
   PORT=3000
   ```

## 🐳 Chạy Redis với Docker
Hệ thống yêu cầu Redis để làm hàng đợi và cache. Cách nhanh nhất là dùng Docker:

```bash
docker run -d --name redis-ai -p 6379:6379 redis
```

## 🏃‍♂️ Chạy ứng dụng

Chế độ phát triển (Auto reload):
```bash
npm run dev
```

## 📮 Hướng dẫn Test với Postman

### 1. Gửi câu hỏi cho AI (POST)
Endpoint này sẽ đẩy yêu cầu vào hàng đợi và trả về `cacheKey` để bạn tra cứu kết quả sau đó.

- **Method:** `POST`
- **URL:** `http://localhost:3000/api/ask`
- **Body (JSON):**
```json
{
    "userId": "user123",
    "prompt": "Thời tiết ở Hanoi hiện tại thế nào?"
}
```
- **Kết quả trả về:**
```json
{
    "status": "pending",
    "message": "Hệ thống AI đang xử lý ngầm yêu cầu của bạn.",
    "jobId": "ai_job_user123_1778661312274", // ID của job
    "cacheKey": "ai_answer:f0c4a183353993790632196eb856cf9c" // Key để tra cứu kết quả
}
```

### 2. Tra cứu kết quả (GET)
Dùng `cacheKey` nhận được từ bước trên để lấy kết quả từ AI.

- **Method:** `GET`
- **URL:** `http://localhost:3000/api/result/ai_answer:f0c4a183353993790632196eb856cf9c` // Thay cachekey bằng key mà bạn nhận được từ bước 1

- **Nếu đang xử lý:**
```json
{
    "status": "pending",
    "message": "AI vẫn đang xử lý hoặc Job đã bị lỗi..."
}
```

- **Khi đã xong:**
```json
{
    "status": "completed",
    "data": "Thời tiết ở Hanoi hiện tại là 25 độ C, có mưa phùn."
}
```

## 📂 Cấu trúc thư mục
- `src/config`: Cấu hình Redis.
- `src/queues`: Định nghĩa hàng đợi (Queue) và bộ xử lý (Worker).
- `src/services`: Logic gọi Claude API và xử lý Cache.
- `src/tools`: Định nghĩa các công cụ (Tools) mà AI có thể sử dụng.
- `src/server.ts`: Điểm khởi chạy Express API.
