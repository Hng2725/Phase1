import Anthropic from '@anthropic-ai/sdk';
import { systemTools } from '../tools/schemas.js';
import { executeTool } from '../tools/executor.js';
import dotenv from 'dotenv';

dotenv.config();

// Khởi tạo SDK (nó sẽ tự động lấy ANTHROPIC_API_KEY từ file .env)
const anthropic = new Anthropic();

export async function processWithClaude(prompt: string): Promise<string> {
    // Lịch sử tin nhắn (Bộ nhớ của AI)
    const messages: Anthropic.MessageParam[] = [
        { role: 'user', content: prompt }
    ];

    let maxLoops = 5; // Cầu dao chống vòng lặp vô tận (Circuit breaker cơ bản)

    while (maxLoops > 0) {
        maxLoops--;
        console.log(`[Claude Service] Đang suy nghĩ... (Còn tối đa ${maxLoops} vòng lặp)`);

        // 1. Gửi toàn bộ lịch sử và danh sách đồ nghề (Tools) cho Claude
        const response = await anthropic.messages.create({
            model: 'claude-haiku-4-5-20251001',
            max_tokens: 1024,
            tools: systemTools,
            messages: messages,
        });

        // 2. Lưu câu trả lời của Claude vào bộ nhớ để giữ ngữ cảnh
        messages.push({ role: 'assistant', content: response.content });

        // 3. Kiểm tra xem Claude có đòi dùng Tool hay không?
        if (response.stop_reason === 'tool_use') {
            // Tìm tất cả các khối lệnh tool_use trong câu trả lời
            const toolUseBlocks = response.content.filter(c => c.type === 'tool_use') as Anthropic.ToolUseBlock[];

            if (toolUseBlocks.length > 0) {
                const toolResultsContent: Anthropic.ToolResultBlockParam[] = [];

                for (const toolUseBlock of toolUseBlocks) {
                    // Chạy Tool thực tế thông qua executor
                    const toolResult = await executeTool(toolUseBlock.name, toolUseBlock.input);

                    toolResultsContent.push({
                        type: 'tool_result',
                        tool_use_id: toolUseBlock.id,
                        content: toolResult,
                    });
                }

                // Gửi TẤT CẢ kết quả lại cho Claude trong một message duy nhất
                messages.push({
                    role: 'user',
                    content: toolResultsContent
                });

                // Vòng lặp while sẽ tiếp tục quay lại vòng mới để Claude phân tích toolResult này
            }
        }
        else if (response.stop_reason === 'end_turn') {
            // 4. Nếu Claude bảo "xong rồi", ta trích xuất câu trả lời chữ và kết thúc
            const textBlock = response.content.find(c => c.type === 'text') as Anthropic.TextBlock;
            return textBlock?.text || "Đã xử lý xong nhưng không có văn bản trả về.";
        }
    }

    throw new Error("Hệ thống AI vượt quá số vòng lặp cho phép (Lỗi logic Tool Use).");
}