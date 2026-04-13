import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface TryOnParams {
  baseImage: string; // base64 (Person or previous result)
  itemImage: string; // base64 (Clothing or Accessory)
  itemType: "clothing" | "accessory";
}

export async function performVirtualTryOn(params: TryOnParams): Promise<{ imageUrl: string; analysis: string }> {
  const { baseImage, itemImage, itemType } = params;

  const parts: any[] = [
    {
      inlineData: {
        data: baseImage.split(",")[1],
        mimeType: "image/png",
      },
    },
    {
      inlineData: {
        data: itemImage.split(",")[1],
        mimeType: "image/png",
      },
    },
  ];

  let prompt = "You are a professional AI Virtual Try-On engine (Gemini Nano Banana Pro). ";
  prompt += "I am providing a base photo (a person) and an image of an item to try on. ";
  
  if (itemType === "clothing") {
    prompt += "The second image is a piece of clothing (it could be a top, pants, or a full outfit). ";
    prompt += "Please synthesize a new image where the person is wearing this clothing. ";
    prompt += "Ensure the clothing fits the person's body curves perfectly and looks realistic. ";
    prompt += "If the person is already wearing something, replace it with this new item. ";
  } else {
    prompt += "The second image is an accessory (like shoes, a hat, or a bag). ";
    prompt += "Please synthesize a new image where the person is wearing/carrying this accessory. ";
    prompt += "Ensure the accessory is placed correctly (e.g., shoes on feet) and looks natural with the existing outfit. ";
  }

  prompt += "Return the synthesized image. Also provide a brief professional fashion analysis of the look.";

  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: "3:4"
        }
      }
    });

    let imageUrl = "";
    let analysis = "";

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      } else if (part.text) {
        analysis += part.text;
      }
    }

    if (!imageUrl) {
      // Fallback if no image returned (sometimes happens if it just gives text)
      throw new Error("No image generated. Please try again or check your API key.");
    }

    return { imageUrl, analysis };
  } catch (error: any) {
    console.error("Gemini Try-On Error:", error);
    if (error.message?.includes("API key")) {
      throw new Error("請確保您已在設定中配置了正確的 Gemini API 金鑰。");
    }
    throw error;
  }
}
