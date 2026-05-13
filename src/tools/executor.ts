import { weatherToolSchema, WeatherInputZod } from './schemas.js';

// Hàm mô phỏng gọi API thời tiết thực tế
async function fetchWeatherFromAPI(location: string, unit: string) {
    // Thực tế bạn sẽ dùng axios hoặc fetch gọi OpenWeatherMap...
    if (location.toLowerCase() === 'hanoi') return `25 độ ${unit}, có mưa phùn.`;
    return `30 độ ${unit}, trời nắng đẹp.`;
}

// Router chính để chạy Tool
export async function executeTool(toolName: string, toolInput: any): Promise<string> {
    console.log(`[Tool Executor] Claude yêu cầu chạy tool: ${toolName}`);

    try {
        switch (toolName) {
            case 'get_weather':
                // 1. Validate bằng Zod chống lỗi ngớ ngẩn từ AI
                const safeInput = WeatherInputZod.parse(toolInput);
                // 2. Chạy hàm thực
                const weatherResult = await fetchWeatherFromAPI(safeInput.location, safeInput.unit);
                return weatherResult;

            default:
                throw new Error(`Tool không tồn tại: ${toolName}`);
        }
    } catch (error: any) {
        console.error(`[Tool Executor] Lỗi khi chạy ${toolName}:`, error.message);
        // TRICK QUAN TRỌNG: Trả về chính thông báo lỗi dạng chuỗi để Claude đọc và tự sửa sai!
        return JSON.stringify({ error: 'Failed to execute tool', details: error.message });
    }
}