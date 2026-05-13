import { Redis } from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

// Sử dụng URL từ biến môi trường hoặc mặc định là localhost
const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

// Cấu hình Redis chuẩn cho BullMQ
export const redisConnection = new Redis(REDIS_URL, {
    maxRetriesPerRequest: null, // Bắt buộc đối với BullMQ
    enableReadyCheck: false,
    retryStrategy: (times: number) => {
        // Thử lại kết nối sau mỗi 2 giây nếu Redis bị sập
        return Math.max(Math.min(times * 50, 2000), 2000);
    }
});

redisConnection.on('connect', () => {
    console.log('✅ Đã kết nối thành công tới Redis!');
});

redisConnection.on('error', (err: Error) => {
    console.error('❌ Lỗi kết nối Redis:', err.message);
});