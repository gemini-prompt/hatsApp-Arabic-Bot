import { askGemini } from '../libs/ai.js';
export default {
  name: 'ai',
  commands: ['ai'],
  async execute({ sock, from, text, m }) {
    const question = text.slice(2).trim();
    if (!question) {
      await sock.sendMessage(from, { text: 'كتب سؤالك من بعد الأمر، مثال: !ai شرح ليا الذكاء الاصطناعي' }, { quoted: m });
      return;
    }
    await sock.sendMessage(from, { text: '⏳ كنوجد الجواب...' }, { quoted: m });
    try {
      const answer = await askGemini(question);
      await sock.sendMessage(from, { text: answer }, { quoted: m });
    } catch (error) {
      await sock.sendMessage(from, { text: 'وقع مشكل فخدمة AI: ' + (error.message || 'خطأ غير معروف') }, { quoted: m });
    }
  }
};
