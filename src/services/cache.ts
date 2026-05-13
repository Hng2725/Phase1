import { redisConnection } from '../config/redis.js';

export async function getFromCache(key: string): Promise<string | null> {
    try {
        const data = await redisConnection.get(key);
        return data;
    } catch (error) {
        console.error(`[Cache GET Error] Lỗi khi đọc Redis key ${key}:`, error);
        return null; // Nếu Redis sập, cứ coi như Cache Miss để hệ thống chạy tiếp
    }
}

export async function setToCache(key: string, value: string, ttlSeconds: number = 3600) {
    try {
        // Lưu vào Redis với thời gian sống (TTL), mặc định 1 giờ (3600 giây)
        await redisConnection.set(key, value, 'EX', ttlSeconds);
        console.log(`💾 Đã lưu kết quả vào Cache: [${key}]`);
    } catch (error) {
        console.error(`[Cache SET Error] Lỗi khi ghi Redis key ${key}:`, error);
    }
}