import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface EnhancedPrompt {
  primary_prompt: string;
  negative_prompt: string;
  style_modifiers: string;
  technical_specs: string;
}

export const STYLES = [
  {
    id: "photorealistic",
    name: "Photorealistic",
    description: "RAW photography, 8K studio quality, cinematic lighting",
    preview: "https://picsum.photos/seed/photography/400/600",
    modifiers: "highly detailed, 8k resolution, cinematic lighting, sharp focus, professional photography, realistic textures"
  },
  {
    id: "watercolor",
    name: "Watercolor",
    description: "Soft washes, visible paper texture, gentle blending",
    preview: "https://picsum.photos/seed/watercolor/400/600",
    modifiers: "watercolor painting, soft edges, paper texture, artistic brushstrokes, pastel colors, dreamlike"
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    description: "Neon palette, high-contrast, rain-soaked streets",
    preview: "https://picsum.photos/seed/cyberpunk/400/600",
    modifiers: "cyberpunk aesthetic, neon lights, synthwave colors, futuristic city, rainy night, high contrast, volumetric fog"
  },
  {
    id: "artdeco",
    name: "Art Deco",
    description: "Geometric luxury, symmetry, metallic finishes",
    preview: "https://picsum.photos/seed/artdeco/400/600",
    modifiers: "art deco style, geometric patterns, gold and black, elegant, symmetrical, 1920s luxury, metallic accents"
  },
  {
    id: "3drender",
    name: "3D Render",
    description: "Unreal Engine 5, Octane Render, glossy materials",
    preview: "https://picsum.photos/seed/3d/400/600",
    modifiers: "3D render, octane render, unreal engine 5, ray tracing, subsurface scattering, glossy materials, high fidelity"
  },
  {
    id: "anime",
    name: "Anime",
    description: "Studio Ghibli style, hand-painted textures",
    preview: "https://picsum.photos/seed/anime/400/600",
    modifiers: "anime style, studio ghibli aesthetic, hand-painted, vibrant colors, whimsical, detailed background"
  },
  {
    id: "custom",
    name: "Custom Style",
    description: "Define your own artistic direction",
    preview: "https://picsum.photos/seed/custom/400/600",
    modifiers: ""
  }
];

export async function enhancePrompt(userPrompt: string, styleId: string, customStyleName?: string): Promise<EnhancedPrompt> {
  const style = STYLES.find(s => s.id === styleId) || STYLES[0];
  const finalStyleName = styleId === 'custom' && customStyleName ? customStyleName : style.name;
  
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `You are an expert creative director for high-resolution 8K wallpapers. 
    Your task is to take a simple user prompt and expand it into a technical masterpiece description.
    User Prompt: "${userPrompt}"
    Desired Style: "${finalStyleName}"
    
    Return a JSON object with:
    - primary_prompt: The high-signal description.
    - negative_prompt: Elements to exclude (e.g., "text, blur, watermark, low quality").
    - style_modifiers: Specific tokens for the ${finalStyleName} style.
    - technical_specs: Resolution and rendering instructions.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          primary_prompt: { type: Type.STRING },
          negative_prompt: { type: Type.STRING },
          style_modifiers: { type: Type.STRING },
          technical_specs: { type: Type.STRING },
        },
        required: ["primary_prompt", "negative_prompt", "style_modifiers", "technical_specs"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function generateWallpaper(enhanced: EnhancedPrompt, aspectRatio: "1:1" | "9:16" | "16:9" | "3:4" | "4:3" = "9:16") {
  const fullPrompt = `${enhanced.primary_prompt}. Style: ${enhanced.style_modifiers}. Technical: ${enhanced.technical_specs}. Negative: ${enhanced.negative_prompt}`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: fullPrompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
      }
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}
