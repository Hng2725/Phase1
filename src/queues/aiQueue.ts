import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis.js';

// Khởi tạo hàng đợi có tên 'ai-tasks'
export const aiQueue = new Queue('ai-tasks', {
    connection: redisConnection,
});

/**
 * Hàm thêm một tác vụ gọi AI vào hàng đợi
 */
export async function addAITaskToQueue(prompt: string, userId: string, cacheKey: string) {
    // Tạo jobId duy nhất dựa trên thời gian và userId để dễ trace log
    const uniqueJobId = `ai_job_${userId}_${Date.now()}`;

    const job = await aiQueue.add(
        'process-claude-prompt', // Tên của loại công việc
        { prompt, userId, cacheKey },      // Dữ liệu truyền vào cho Worker
        {
            jobId: uniqueJobId,    // Giúp chống trùng lặp (Idempotent)
            attempts: 3,           // Thử lại tối đa 3 lần nếu API Claude lỗi
            backoff: {
                type: 'exponential', // Nếu lỗi, đợi 1s -> 2s -> 4s rồi mới thử lại
                delay: 1000,
            },
            removeOnComplete: true, // Xóa khỏi Queue khi chạy xong để đỡ đầy Redis
            removeOnFail: false,    // Giữ lại nếu lỗi nặng để Dev còn debug
        }
    );

    console.log(`📥 Đã đưa yêu cầu của User [${userId}] vào hàng đợi. Job ID: ${job.id}`);
    return job;
}