import { GoogleGenerativeAI } from '@google/generative-ai';

const BIOMETRICS_PROMPT = `Analyze this person's photo for personal styling.
Return ONLY raw JSON (no markdown) with exact keys:
{"skinToneHex":"#HEX","undertone":"warm|cool|neutral|olive","bodyShape":"string","faceShape":"string"}`;

export const analyzeUserBiometrics = async (base64Image, mimeType = 'image/jpeg') => {
  const provider = process.env.AI_PROVIDER || 'ollama';

  if (provider === 'ollama') {
    const res = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3-vl:8b',
        messages: [{ role: 'user', content: BIOMETRICS_PROMPT, images: [base64Image] }],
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
  const result = await model.generateContent([
    BIOMETRICS_PROMPT,
    { inlineData: { data: base64Image, mimeType } },
  ]);
  return JSON.parse(result.response.text());
};