const tips = [
  [/obb|main\.\d+\./i, 'ملف OBB خاصو يكون داخل Android/obb/اسم-حزمة-اللعبة/. تأكد أن اسم المجلد مطابق لاسم الحزمة وأن الملف كامل.'],
  [/parse error|there was a problem parsing/i, 'غالباً APK غير متوافق مع إصدار Android أو الملف ناقص. تأكد من معمارية الجهاز وإصدار النظام.'],
  [/app not installed|لم يتم تثبيت التطبيق/i, 'تأكد من المساحة، واحذف النسخة القديمة إذا كان توقيعها مختلفاً، وتحقق من توافق APK.'],
  [/insufficient storage|مساحة غير كافية/i, 'فرّغ مساحة إضافية. التثبيت قد يحتاج مساحة مؤقتة فوق حجم APK وOBB.'],
  [/download|تحميل|انقطع/i, 'الاستكمال كيتطلب أن السيرفر يدعم HTTP Range. جرّب رابط HTTPS مباشر واتصال مستقر.']
];
export default {
  name: 'offline-helper',
  commands: ['ai', 'حل', 'نصيحة', 'مساعدةai'],
  async execute({ sock, from, text, command, m }) {
    const question = text.replace(/^(ai|حل|نصيحة|مساعدةai)\s*/i, '').trim();
    if (command === 'نصيحة') return sock.sendMessage(from, { text: '🎯 قبل تثبيت لعبة كبيرة:\n1. تأكد من المساحة الحرة.\n2. APK وOBB خاصهم يكونو من نفس الإصدار.\n3. راجع توافق Android ومعمارية المعالج.\n4. تحقق من حجم الملفات بعد التحميل.' }, { quoted: m });
    if (!question) return sock.sendMessage(from, { text: 'المساعد المحلي كيشخّص أخطاء APK وOBB بلا API. مثال: !حل App not installed أو !ai فين نحط OBB؟' }, { quoted: m });
    let answer = tips.find(([pattern]) => pattern.test(question))?.[1];
    if (!answer && /فين|أين|مكان|folder|path/i.test(question) && /obb/i.test(question)) answer = 'المسار المعتاد Android/obb/اسم-حزمة-اللعبة/، وحط ملف OBB داخله. خاص اسم الحزمة يطابق اللعبة.';
    if (!answer && /apk|obb|لعبة|game|تثبيت/i.test(question)) answer = 'عطيني نص الخطأ واسم اللعبة وإصدار Android باش نعطيك تشخيص من القواعد المحلية.';
    if (!answer) answer = 'هاد المساعد محلي بقواعد مدمجة، ماشي نموذج توليدي. ما عنديش قاعدة كافية لهاد السؤال.';
    return sock.sendMessage(from, { text: '🧠 المساعد المحلي:\n' + answer }, { quoted: m });
  }
};
