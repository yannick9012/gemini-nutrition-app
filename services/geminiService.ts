import { NutritionData, FoodLogEntry, DailyAnalysis } from "../types";

// *******************************************************************
// IMPORTANT: THIS FILE NO LONGER CALLS GEMINI API DIRECTLY.
// IT CALLS THE NETLIFY FUNCTION PROXY (gemini-proxy.ts) INSTEAD.
// *******************************************************************

// 定义后端 Function 代理的路径
const PROXY_PATH = "/.netlify/functions/gemini-proxy";

/**
 * 通用代理函数：所有对 Gemini 的请求都通过这个函数转发到后端 Function。
 * @param endpoint 对应后端 Function 中的处理函数名称 (analyzeFood, analyzeCompositeDish, etc.)
 * @param payload 传入 Function 的数据（例如 prompt, ingredients, logs）
 */
async function callGeminiProxy(endpoint: string, payload: any): Promise<any> {
    // 确保用户已登录的逻辑可以保持，但现在只需确保存在 API Key 的替代物（例如 session token）
    // 为了简化，我们只检查后端是否能响应。
    
    try {
        const response = await fetch(PROXY_PATH, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            // 将要发送的数据和目标处理函数名一起打包发送给后端
            body: JSON.stringify({ endpoint, payload }),
        });

        if (response.status === 401) {
             throw new Error("请先登录以使用 AI 功能");
        }
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Proxy call failed: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data.result;

    } catch (error) {
        console.error("Gemini Proxy Error:", error);
        // 返回用户友好的错误信息
        throw new Error(error.message || "无法连接到营养分析服务。请检查网络或稍后重试。");
    }
}


// 1. ** analyzeFood (单个食物分析) **
export const analyzeFood = async (foodName: string, quantity: number, unit: string): Promise<NutritionData[]> => {
    // 将所有参数打包发送给后端 Function
    const payload = { foodName, quantity, unit };

    const rawResponse = await callGeminiProxy("analyzeFood", payload);
    
    try {
        // 后端 Function 应该返回 JSON 字符串，这里解析它
        const result = JSON.parse(rawResponse);
        
        // 执行原本的后处理逻辑
        return result.items.map((item: any) => ({
            ...item,
            servingSize: `${quantity}${unit}`
        })) as NutritionData[];
    } catch (e) {
        console.error("Failed to parse JSON from proxy", e);
        throw new Error("AI response format error");
    }
};


// 2. ** analyzeCompositeDish (复合菜肴分析) **
export const analyzeCompositeDish = async (
    ingredients: { name: string; amount: number; unit: string }[],
    method: string
): Promise<NutritionData> => {
    // 将所有参数打包发送给后端 Function
    const payload = { ingredients, method };
    
    const rawResponse = await callGeminiProxy("analyzeCompositeDish", payload);

    try {
        const data = JSON.parse(rawResponse);
        return { ...data, isCustom: true, servingSize: "整份 (Total)" };
    } catch (e) {
        console.error("Failed to parse custom dish JSON from proxy", e);
        throw new Error("AI response format error");
    }
};


// 3. ** generateFoodImage (图像生成) **
export const generateFoodImage = async (foodName: string): Promise<string | null> => {
    // 图像生成通常需要不同的模型和设置，因此我们为其创建单独的后端调用
    const payload = { foodName };
    try {
        const rawResponse = await callGeminiProxy("generateFoodImage", payload);

        // 后端 Function 返回 base64 图像数据
        return rawResponse;
    } catch (e) {
        console.error("Image generation failed via proxy", e);
        return null;
    }
};


// 4. ** evaluateDailyIntake (每日摄入评估) **
export const evaluateDailyIntake = async (logs: FoodLogEntry[], tdee: number): Promise<DailyAnalysis> => {
    // 将所有参数打包发送给后端 Function
    const payload = { logs, tdee };

    const rawResponse = await callGeminiProxy("evaluateDailyIntake", payload);

    if(!rawResponse) throw new Error("No analysis generated");
    
    return JSON.parse(rawResponse) as DailyAnalysis;
};