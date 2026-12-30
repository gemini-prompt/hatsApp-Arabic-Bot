# بوت واتساب العربي

بوت واتساب يعمل عبر Termux، مع أوامر الألعاب والتحميل، ودردشة تلقائية في الخاص فقط.

## الميزات
- رد تلقائي على الرسائل العادية في الخاص؛ المجموعات لا يرد فيها إلا على الأوامر.
- تكامل اختياري مع Gemini API للدردشة. بدون المفتاح واسم الموديل يعمل رد محلي محدود فقط، وليس ذكاءً اصطناعياً كاملاً.
- بحث عن الألعاب في APKPure وAPKMirror وUptodown وGoogle Play.
- تحميل روابط HTTPS مباشرة من النطاقات المسموحة، مع استكمال جزئي عند دعم HTTP Range.
- حد أقصى للتحميل 12GB، مع فحص حجم البيانات أثناء وصولها، وفحص كل تحويل للرابط.
- مساعد محلي لتشخيص بعض أخطاء APK/OBB.
- فحص أولي للرابط وDNS عبر `!فحص` و`!dns`.

## التثبيت على Termux
يتطلب Node.js 20 أو أحدث:
```bash
pkg update -y && pkg upgrade -y
pkg install nodejs-lts git -y
termux-setup-storage
git clone https://github.com/gemini-prompt/hatsApp-Arabic-Bot.git
cd hatsApp-Arabic-Bot
npm install
cp .env.example .env
nano .env
npm start
```

## إعداد الدردشة الذكية
ضع مفتاح Gemini API في `GEMINI_API_KEY` واسم موديل نصي متاح لحسابك في `GEMINI_CHAT_MODEL`. لا تضع المفتاح داخل الكود أو GitHub. الرسائل التي يرسلها المستخدمون للبوت ستُرسل إلى Google عند تفعيل هذا التكامل؛ أخبر المستخدمين بذلك واحمِ المفتاح.

للتحكم من رقم المالك:
- `!بوت تشغيل`
- `!بوت إيقاف`

## الأوامر
- `!بحث اسم اللعبة`
- `!تحميل https://رابط-مباشر/file.obb`
- `!حالة` و`!إلغاء` و`!مجلد`
- `!حل نص الخطأ` و`!نصيحة`
- `!فحص https://example.com`
- `!dns example.com`
- `!منيو`

## Nano Banana 3
معرّف النموذج هو `gemini-nano-banana-3`. وفق وثائق Google الحالية، هذا النموذج على Gemini platform يتطلب Google Cloud مع مصادقة OAuth/ADC على `locations/global`، ومفتاح Express API العادي غير مدعوم. لذلك لا ندّعي أن توليد الصور يعمل قبل إعداد مصادقة Google Cloud واختباره. يدعم النموذج توليد وتعديل الصور حتى 8K. راجع:
https://docs.cloud.google.com/gemini/platform/models/guides/gemini-nano-banana-3

## حدود وأمان
- البحث يعطي صفحات بحث ولا يستخرج روابط تنزيل مخفية.
- التحميل يقبل HTTPS من نطاقات محددة فقط، ويفحص كل تحويل للرابط.
- لا يتجاوز View Once ولا يحفظ محتوى خاصاً محمياً.
- لا ينفذ اختراق حسابات أو أجهزة الآخرين. أدوات الأمن مخصصة للأنظمة التي تملكها أو لديك إذن بفحصها.
- لا ترفع `.env` أو مجلد `stiletto-session` أو مفاتيح API إلى GitHub.
- تأكد من مصدر ملفات APK/OBB وتوافقها قبل تثبيتها.
