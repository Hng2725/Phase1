import type { Tool } from '@anthropic-ai/sdk/resources/index.js';
import { z } from 'zod';

// 1. Định nghĩa Schema cho Anthropic
export const weatherToolSchema: Tool = {
    name: 'get_weather',
    description: 'Lấy thông tin thời tiết hiện tại của một thành phố. Chỉ dùng khi người dùng hỏi về thời tiết.',
    input_schema: {
        type: 'object',
        properties: {
            location: {
                type: 'string',
                description: 'Tên thành phố (VD: Hanoi, Ho Chi Minh, Tokyo)',
            },
            unit: {
                type: 'string',
                enum: ['celsius', 'fahrenheit'],
                description: 'Đơn vị nhiệt độ (mặc định là celsius)',
            }
        },
        required: ['location'],
    },
};

// Gom tất cả tool lại thành mảng để nạp vào Claude
export const systemTools: Tool[] = [weatherToolSchema];

// 2. Định nghĩa Zod Validator để kiểm tra Dữ liệu Claude trả về trước khi chạy Code
export const WeatherInputZod = z.object({
    location: z.string().min(2),
    unit: z.enum(['celsius', 'fahrenheit']).default('celsius'),
});