import { GoogleGenAI } from "@google/genai";

export const getChatbotResponse = async (prompt: string): Promise<{ text: string, sources: { title: string, uri: string }[] }> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    const text = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const sources = groundingChunks
        .map((chunk: any) => chunk.web ? ({ title: chunk.web.title, uri: chunk.web.uri }) : null)
        .filter((source: any): source is { title: string, uri: string } => source !== null);

    return { text, sources };
};