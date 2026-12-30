import { config } from './config.js';
export async function askGemini(prompt) {
  if (!config.geminiApiKey) return 'خدمة الذكاء الاصطناعي ما مفعّلاش. زِد GEMINI_API_KEY فملف .env.';
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
    encodeURIComponent(config.geminiModel) + ':generateContent?key=' + encodeURIComponent(config.geminiApiKey);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: 'أجب باللغة العربية الواضحة وباختصار، واستعمل الدارجة المغربية عندما يناسب السياق.' }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'Gemini API error');
  return data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim() || 'ما قدرتش نولد جواب دابا.';
}
