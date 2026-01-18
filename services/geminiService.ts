
import { GoogleGenAI } from "@google/genai";

/**
 * Service to interact with the Google Gemini API.
 * Adheres to @google/genai coding guidelines.
 */
export const getGeminiResponse = async (prompt: string) => {
  // Use process.env.API_KEY directly when initializing the client.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "أنت مساعد ذكي لبوابة القصر وفقوع. قدم معلومات دقيقة ومفيدة عن لواء القصر ولواء فقوع في الأردن. تحدث بلهجة أردنية مهذبة أو باللغة العربية الفصحى. كن ودوداً ومرحباً.",
      },
    });

    // The .text property directly returns the generated string.
    return response.text || "عذراً، لم أستطع معالجة الطلب حالياً.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "حدث خطأ في الاتصال بالذكاء الاصطناعي.";
  }
};
