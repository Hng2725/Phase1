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

export const cryptoToolSchema: Tool = {
    name: 'get_crypto_price',
    description: 'Lấy giá hiện tại của một loại tiền điện tử (Cryptocurrency) theo USD.',
    input_schema: {
        type: 'object',
        properties: {
            coin: {
                type: 'string',
                description: 'Ký hiệu của loại tiền điện tử (VD: BTC, ETH, SOL)',
            }
        },
        required: ['coin'],
    },
};

export const calculateToolSchema: Tool = {
    name: 'calculate',
    description: 'Tính toán biểu thức toán học (chỉ dùng các phép tính cơ bản).',
    input_schema: {
        type: 'object',
        properties: {
            expression: {
                type: 'string',
                description: 'Biểu thức toán học cần tính (VD: 2 + 2 * 3, 100 / 5)',
            }
        },
        required: ['expression'],
    },
};

// Gom tất cả tool lại thành mảng để nạp vào Claude
export const systemTools: Tool[] = [weatherToolSchema, cryptoToolSchema, calculateToolSchema];

// 2. Định nghĩa Zod Validator để kiểm tra Dữ liệu Claude trả về trước khi chạy Code
export const WeatherInputZod = z.object({
    location: z.string().min(2),
    unit: z.enum(['celsius', 'fahrenheit']).default('celsius'),
});

export const CryptoInputZod = z.object({
    coin: z.string().min(2).toUpperCase(),
});

export const CalculateInputZod = z.object({
    expression: z.string().min(1),
});