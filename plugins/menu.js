export default {
  name: 'menu',
  commands: ['منيو', 'menu', 'مساعدة', 'help', 'start'],
  async execute({ sock, from, config, uptime, m }) {
    const p = config.prefix;
    const text =
      '╭───〔 🤖 ' + config.botName + ' 〕\n' +
      '│ الحالة: خدام\n│ مدة التشغيل: ' + uptime + '\n' +
      '╰──────────────\n\n' +
      '📌 الأوامر العامة\n' +
      '• ' + p + 'ping : اختبار الاستجابة\n' +
      '• ' + p + 'وقت : الوقت\n' +
      '• ' + p + 'ai سؤالك : الذكاء الاصطناعي\n\n' +
      '👥 أوامر المجموعات\n' +
      '• ' + p + 'قواعد : القوانين\n' +
      '• ' + p + 'منشن : منشن الأعضاء (للمشرف)\n' +
      '• ' + p + 'تصويت سؤال | خيار 1 | خيار 2\n\n' +
      'اكتب ' + p + 'مساعدة لعرض هاد القائمة.';
    await sock.sendMessage(from, { text }, { quoted: m });
  }
};
