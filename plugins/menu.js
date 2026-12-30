export default {
  name: 'menu',
  commands: ['منيو', 'menu', 'مساعدة', 'help', 'start'],
  async execute({ sock, from, config, uptime, m }) {
    const p = config.prefix;
    const text = '🤖 *' + config.botName + '*\nالحالة: خدام | مدة التشغيل: ' + uptime +
      '\n\n💬 الدردشة التلقائية: الخاص فقط (المجموعات بالأوامر)' +
      '\n🔎 البحث: ' + p + 'بحث اسم اللعبة' +
      '\n📦 التحميل: ' + p + 'تحميل رابط مباشر اسم الملف' +
      '\n📊 التتبع: ' + p + 'حالة | ' + p + 'إلغاء | ' + p + 'مجلد' +
      '\n🧠 التشخيص المحلي: ' + p + 'حل نص الخطأ | ' + p + 'نصيحة' +
      '\n🛡️ أدوات آمنة: ' + p + 'فحص رابط URL | ' + p + 'DNS اسم-النطاق | ' + p + 'SSL النطاق | ' + p + 'منافذ IP محلي' +
      '\n⚙️ التحكم (للمالك): ' + p + 'بوت تشغيل | ' + p + 'بوت إيقاف' +
      '\n\nNano Banana 3 يحتاج إعداد Google Cloud، مع مصادقة وصلاحيات مناسبة.';
    await sock.sendMessage(from, { text }, { quoted: m });
  }
};
