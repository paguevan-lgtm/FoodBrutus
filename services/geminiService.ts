
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const enhanceProductImage = async (
  base64Image: string, 
  category: string, 
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1",
  referenceBase64?: string,
  similarity: number = 50
): Promise<string> => {
  const ai = getAI();
  
  // Guidance based on similarity percentage
  let similarityGuidance = "";
  if (similarity > 80) {
    similarityGuidance = "STRICT FIDELITY: Maintain the exact composition, ingredients, and shapes from the original image. Only improve lighting, resolution, and surface textures to make it look professional.";
  } else if (similarity < 20) {
    similarityGuidance = "HIGH CREATIVITY: Use the original image only as a loose concept for the dish. Feel free to completely redesign the plating, background, and composition to achieve the most stunning 4K professional food result possible.";
  } else {
    similarityGuidance = `BALANCED APPROACH: Keep the core essence of the original product but enhance the presentation significantly. (Targeting ${similarity}% fidelity to original shapes/colors).`;
  }

  let prompt = `Generate an ultra-realistic, 4K professional food photography version of this ${category}. 
    ${similarityGuidance}
    Focus on vibrant colors, perfect lighting (studio setup), high saturation, appetizing texture, and professional plating. 
    Make it look 100% more delicious than the original.`;

  const contents: any = {
    parts: [
      { inlineData: { data: base64Image, mimeType: 'image/png' } },
    ]
  };

  if (referenceBase64) {
    contents.parts.push({ inlineData: { data: referenceBase64, mimeType: 'image/png' } });
    prompt += ` IMPORTANT: Use the second image provided as a STYLE REFERENCE. Replicate its lighting, mood, color palette, background style, and general aesthetic while maintaining the subject from the first image.`;
  } else {
    prompt += ` The background should be elegant and blurred (bokeh).`;
  }

  contents.parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: contents,
    config: {
        imageConfig: {
            aspectRatio: aspectRatio
        }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Failed to generate image");
};

export const generateInstagramCopy = async (productName: string, category: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Crie um texto curto e altamente persuasivo para o Instagram sobre um(a) ${category} chamado(a) "${productName}". 
    Use emojis, foque no sabor, na qualidade dos ingredientes e inclua um call to action para pedir agora. 
    O tom deve ser amigável e "foodie".`,
  });

  return response.text || "Descrição não gerada.";
};

export const parseNewProductData = async (productName: string, description: string): Promise<{price: number, category: string}> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Baseado no produto "${productName}" e descrição "${description}", sugira uma categoria (Snack, Pizza, Drink, Dessert, Meal) e um preço justo em Reais. Retorne apenas JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          price: { type: Type.NUMBER },
          category: { type: Type.STRING }
        },
        required: ["price", "category"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const generateProductVideo = async (
  base64Image: string,
  prompt: string,
  aspectRatio: "9:16" | "16:9",
  onProgress: (status: string) => void
): Promise<string> => {
  // Create a fresh instance to ensure the latest API key from user selection is used
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  onProgress("Iniciando geração de vídeo...");
  
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    image: {
      imageBytes: base64Image,
      mimeType: 'image/png',
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio
    }
  });

  onProgress("O vídeo está sendo processado. Isso pode levar alguns minutos...");

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    try {
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log("Polling video operation...", operation);
    } catch (e: any) {
      if (e.message?.includes("Requested entity was not found")) {
        throw new Error("KEY_NOT_FOUND");
      }
      throw e;
    }
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed - no URI returned");

  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};
