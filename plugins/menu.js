export default {
  name: 'menu',
  commands: ['منيو', 'menu', 'مساعدة', 'help', 'start'],
  async execute({ sock, from, config, uptime, m }) {
    const p = config.prefix;
    const text = '🎮 *' + config.botName + '*\nالحالة: خدام | مدة التشغيل: ' + uptime +
      '\n\n🔎 البحث: ' + p + 'بحث اسم اللعبة' +
      '\n📦 التحميل: ' + p + 'تحميل رابط مباشر اسم الملف' +
      '\n📊 التتبع: ' + p + 'حالة | ' + p + 'إلغاء | ' + p + 'مجلد' +
      '\n🧠 مساعد بلا API: ' + p + 'حل نص الخطأ | ' + p + 'نصيحة | ' + p + 'ai سؤالك' +
      '\n\nالمصادر: APKPure وAPKMirror وUptodown وGoogle Play.';
    await sock.sendMessage(from, { text }, { quoted: m });
  }
};
