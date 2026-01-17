
import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from "@google/genai";

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || '' });

  async suggestCaptions(base64Image: string): Promise<string[]> {
    const model = 'gemini-2.5-flash';
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image.split(',')[1] || base64Image
      }
    };
    const promptPart = {
      text: "Analyze this image and provide 5 funny, sarcastic, or trending meme captions that fit the context. Return them as a JSON array of strings."
    };

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: { parts: [imagePart, promptPart] },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });
      return JSON.parse(response.text);
    } catch (error) {
      console.error("Caption Error:", error);
      return ["When the code finally works", "Is this a crossover episode?", "Surprised Pikachu face", "Task failed successfully", "Wait, that's illegal"];
    }
  }

  async editImage(base64Image: string, editPrompt: string): Promise<string> {
    // First, analyze original image to get context for better generation
    const analysisResponse = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { 
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] || base64Image } },
          { text: "Describe this image in detail so I can recreate it with modifications." }
        ] 
      }
    });
    
    const context = analysisResponse.text;
    const fullPrompt = `Based on this scene: "${context}". Please generate a new version where: ${editPrompt}. Maintain the core composition but apply the changes requested.`;

    const response = await this.ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: fullPrompt,
      config: {
        numberOfImages: 1,
        aspectRatio: '1:1'
      }
    });

    return `data:image/png;base64,${response.generatedImages[0].image.imageBytes}`;
  }
}
