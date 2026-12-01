import { GoogleGenerativeAI } from '@google/generative-ai';

const BIOMETRICS_PROMPT = `Analyze this person's photo for personal styling.
Return ONLY raw JSON (no markdown) with exact keys:
{"skinToneHex":"#HEX","undertone":"warm|cool|neutral|olive","bodyShape":"string","faceShape":"string"}`;

const GARMENT_PROMPT = `Analyze this clothing item for a digital wardrobe.
Return ONLY raw JSON (no markdown) with exact keys:
{"category":"top|bottom|footwear|outerwear|accessory","subCategory":"string","primaryColor":"string","colorHex":"#HEX","fit":"oversized|slim|regular|relaxed","formality":"casual|smart-casual|formal|streetwear|ethnic"}`;

const runAI = async (prompt, base64Image = null, mimeType = 'image/jpeg') => {
  const provider = process.env.AI_PROVIDER || 'ollama';

  if (provider === 'ollama') {
    const message = { role: 'user', content: prompt };
    if (base64Image) message.images = [base64Image];

    const res = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3-vl:8b',
        messages: [message],
        format: 'json',
        stream: false,
      }),
    });
    const data = await res.json();
    return JSON.parse(data.message.content);
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: 'gemini-3.8-flash',
    generationConfig: { responseMimeType: 'application/json' },
  });
  const parts = base64Image
    ? [prompt, { inlineData: { data: base64Image, mimeType } }]
    : [prompt];
  const result = await model.generateContent(parts);
  return JSON.parse(result.response.text());
};

export const analyzeUserBiometrics = (base64Image, mimeType) =>
  runAI(BIOMETRICS_PROMPT, base64Image, mimeType);

export const analyzeGarment = (base64Image, mimeType) =>
  runAI(GARMENT_PROMPT, base64Image, mimeType);

export const generateOutfitRecommendation = (userProfile, wardrobeItems, occasion) => {
  const prompt = `Act as an expert personal stylist. Select the best outfit from the user's wardrobe for "${occasion}".
User Biometrics: ${JSON.stringify(userProfile)}
Available Wardrobe: ${JSON.stringify(wardrobeItems)}
Return ONLY raw JSON (no markdown) with exact keys:
{"selectedItemIds":["id1","id2"],"outfitTitle":"string","colorTheoryReason":"string","silhouetteReason":"string"}`;

  return runAI(prompt);
};