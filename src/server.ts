import express, { type Request, type Response } from 'express';
import { addAITaskToQueue } from './queues/aiQueue.js';
import { getFromCache } from './services/cache.js';
import crypto from 'crypto';
import './queues/aiWorker.js';

const app = express();
app.use(express.json());

app.post('/api/ask', async (req: Request, res: Response): Promise<any> => {
    try {
        const { prompt, userId } = req.body;

        if (!prompt || !userId) {
            return res.status(400).json({ error: "Thiếu prompt hoặc userId" });
        }

        // Tối ưu: Tạo một mã Hash cho câu hỏi để làm Key lưu Cache
        const queryHash = crypto.createHash('md5').update(prompt.toLowerCase()).digest('hex');
        const cacheKey = `ai_answer:${queryHash}`;

        // 1. [CACHE-ASIDE] Kiểm tra xem câu hỏi này đã có ai hỏi chưa?
        const cachedResult = await getFromCache(cacheKey);
        if (cachedResult) {
            console.log(`🚀 [Cache Hit] Trả về ngay lập tức cho câu hỏi: ${prompt}`);
            return res.json({
                status: 'success',
                source: 'redis_cache',
                data: cachedResult
            });
        }

        // 2. [QUEUEING] Nếu chưa có, đẩy vào hàng đợi BullMQ để Worker xử lý ngầm
        const job = await addAITaskToQueue(prompt, userId, cacheKey);

        // 3. Trả về ngay lập tức cho User JobId để họ không bị treo máy chờ đợi
        return res.status(202).json({
            status: 'pending',
            message: 'Hệ thống AI đang xử lý ngầm yêu cầu của bạn.',
            jobId: job.id,
            cacheKey: cacheKey // Trả về để Frontend có thể dùng ID này polling gọi lại lấy kết quả
        });

    } catch (error: any) {
        console.error("[API Error]", error.message);
        res.status(500).json({ error: "Lỗi Server Internal" });
    }
});

// Thêm API này để Frontend tra cứu kết quả
app.get('/api/result/:cacheKey', async (req: Request, res: Response): Promise<any> => {
    try {
        const { cacheKey } = req.params;

        // Tìm trong Redis xem có kết quả chưa
        const result = await getFromCache(cacheKey as string);

        if (result) {
            // Nếu có rồi thì trả về
            return res.json({
                status: 'completed',
                data: result
            });
        } else {
            // Nếu chưa có, bảo Frontend đợi tiếp
            return res.json({
                status: 'pending',
                message: 'AI vẫn đang xử lý hoặc Job đã bị lỗi...'
            });
        }
    } catch (error) {
        res.status(500).json({ error: "Lỗi Server Internal" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🔥 Hệ thống AI Agent API đang chạy tại http://localhost:${PORT}`);
});