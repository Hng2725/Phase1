import { weatherToolSchema, WeatherInputZod, CryptoInputZod, CalculateInputZod } from './schemas.js';

// Hàm mô phỏng gọi API thời tiết thực tế
async function fetchWeatherFromAPI(location: string, unit: string) {
    // Thực tế bạn sẽ dùng axios hoặc fetch gọi OpenWeatherMap...
    if (location.toLowerCase() === 'hanoi') return `25 độ ${unit}, có mưa phùn.`;
    return `30 độ ${unit}, trời nắng đẹp.`;
}

// Hàm mô phỏng gọi API giá Crypto
async function fetchCryptoPrice(coin: string) {
    const mockPrices: Record<string, string> = {
        'BTC': '65000',
        'ETH': '3500',
        'SOL': '150'
    };
    const price = mockPrices[coin.toUpperCase()];
    if (price) return `Giá hiện tại của ${coin} là $${price} USD.`;
    return `Không tìm thấy giá cho loại tiền điện tử ${coin}.`;
}

// Hàm tính toán biểu thức
function calculateExpression(expression: string) {
    // Sử dụng Function để tính toán an toàn hơn eval một chút (chỉ cho phép biểu thức toán)
    // Lưu ý: Trong thực tế nên dùng thư viện mathjs để an toàn tuyệt đối
    if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
         throw new Error("Biểu thức chứa ký tự không hợp lệ");
    }
    const result = new Function(`return ${expression}`)();
    return `Kết quả của biểu thức '${expression}' là: ${result}`;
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

            case 'get_crypto_price':
                const cryptoInput = CryptoInputZod.parse(toolInput);
                const cryptoResult = await fetchCryptoPrice(cryptoInput.coin);
                return cryptoResult;

            case 'calculate':
                const calcInput = CalculateInputZod.parse(toolInput);
                const calcResult = calculateExpression(calcInput.expression);
                return calcResult;

            default:
                throw new Error(`Tool không tồn tại: ${toolName}`);
        }
    } catch (error: any) {
        console.error(`[Tool Executor] Lỗi khi chạy ${toolName}:`, error.message);
        // TRICK QUAN TRỌNG: Trả về chính thông báo lỗi dạng chuỗi để Claude đọc và tự sửa sai!
        return JSON.stringify({ error: 'Failed to execute tool', details: error.message });
    }
}