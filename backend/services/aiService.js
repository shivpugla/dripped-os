import sharp from 'sharp';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const cleanAndParseJSON = (rawText) => {
  if (!rawText || !rawText.trim()) {
    throw new Error('Ollama returned an empty response. Try again.');
  }

  const cleaned = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  // Extract strictly from the first '{' to the last '}'
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    console.error('RAW OLLAMA OUTPUT:\n', cleaned);
    throw new Error('Model did not return valid JSON.');
  }

  const jsonString = cleaned.slice(start, end + 1);
  try {
    return JSON.parse(jsonString);
  } catch (err) {
    console.error('RAW OLLAMA OUTPUT:\n', cleaned);
    throw err;
  }
};

export const generateVisionJSON = async (prompt, imageBuffer = null, mimeType = 'image/jpeg') => {
  const provider = process.env.AI_PROVIDER || 'ollama';

  let processedBuffer = imageBuffer;
  if (imageBuffer) {
    processedBuffer = await sharp(imageBuffer)
      .resize({ width: 512, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();
    mimeType = 'image/jpeg';
  }

  if (provider === 'ollama') {
    const message = { role: 'user', content: prompt };
    if (processedBuffer) {
      message.images = [processedBuffer.toString('base64')];
    }

    const res = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3.5:4b',
        messages: [message],
        format: 'json',
        think: false,
        stream: false,
        options: {
          num_predict: 1024,
        },
      }),
    });

    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || `Ollama error (${res.status})`);
    }
    const rawText = data.message?.content ?? data.response;
    if (!rawText) {
      throw new Error(`Unexpected Ollama response: ${JSON.stringify(data)}`);
    }
    return cleanAndParseJSON(rawText);
  }

  // Gemini fallback
  const parts = [{ text: prompt }];
  if (processedBuffer) {
    parts.push({
      inlineData: {
        data: processedBuffer.toString('base64'),
        mimeType,
      },
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: parts,
    config: { responseMimeType: 'application/json' },
  });
  return cleanAndParseJSON(response.text);
};

export const analyzeUserBiometrics = async (imageBuffer, mimeType, gender) => {
  const prompt = `Analyze this person's photo (${gender}) for fashion styling. Return ONLY valid JSON with exact keys:
  { "skinToneHex": "#hexcode", "undertone": "warm|cool|neutral|olive", "bodyShape": "string", "faceShape": "string", "styleNotes": "1-sentence tip" }`;
  return generateVisionJSON(prompt, imageBuffer, mimeType);
};

export const analyzeGarment = async (imageBuffer, mimeType) => {
  const prompt = `Analyze this clothing item image. Return ONLY valid JSON with exact keys:
  { "category": "top|bottom|outerwear|footwear|accessory", "subCategory": "e.g. hoodie, cargo pants, sneakers", "primaryColor": "color name", "colorHex": "#hexcode", "pattern": "solid|striped|plaid|graphic|textured", "fit": "oversized|regular|slim|relaxed", "formality": "casual|streetwear|smart-casual|formal", "season": ["all-season"] }`;
  return generateVisionJSON(prompt, imageBuffer, mimeType);
};

export const generateOutfitRecommendation = async (userProfile, wardrobeItems, occasion) => {
  const compactItems = wardrobeItems.map((i) => ({
    id: i._id,
    category: i.category,
    subCategory: i.subCategory,
    color: i.primaryColor,
    fit: i.fit,
    formality: i.formality,
  }));

  const prompt = `You are a master fashion stylist. Pick the best outfit from the user's wardrobe for "${occasion}".
User Biometrics: undertone=${userProfile.undertone}, bodyShape=${userProfile.bodyShape}, gender=${userProfile.gender}.
Wardrobe Items: ${JSON.stringify(compactItems)}
Return ONLY valid JSON with exact keys (keep reasons to 1 short sentence each):
{ "outfitTitle": "catchy name", "selectedItemIds": ["id1", "id2"], "colorTheoryReason": "1 short sentence", "silhouetteReason": "1 short sentence" }`;

  return generateVisionJSON(prompt);
};