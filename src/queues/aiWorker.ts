import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import { processWithClaude } from '../services/claude.js';
import { setToCache } from '../services/cache.js';

export const aiWorker = new Worker('ai-tasks', async (job: Job) => {
    const { prompt, userId, cacheKey } = job.data;
    console.log(`[Worker] Đang xử lý Job ${job.id} của User: ${userId}...`);

    try {
        // Gọi hàm AI xử lý chính (Chúng ta sẽ viết ở phần dịch vụ Claude)
        // const result = await processWithClaude(prompt);
        const result = await processWithClaude(prompt);

        await setToCache(cacheKey, result);

        console.log(`[Worker] Hoàn thành Job ${job.id}`);

        // Lưu kết quả vào Redis Cache để API lấy ra trả về cho người dùng (Sẽ viết sau)
        // await saveToCache(`result:${job.id}`, result);

        return result;
    } catch (error: any) {
        console.error(`[Worker] Lỗi ở Job ${job.id}:`, error.message);
        throw error; // Quăng lỗi để BullMQ biết và kích hoạt cơ chế Retry (Thử lại)
    }
}, {
    connection: redisConnection,
    concurrency: 5 // Xử lý đồng thời tối đa 5 tác vụ AI cùng lúc
});

aiWorker.on('failed', (job, err) => {
    console.log(`❌ Job ${job?.id} thất bại sau nhiều lần thử: ${err.message}`);
});