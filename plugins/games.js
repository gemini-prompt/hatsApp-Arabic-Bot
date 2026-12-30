import { downloadFile, getDownloadDirectory, getJob, cancelJob } from '../libs/downloads.js';
const providers = [
  ['APKPure', 'https://apkpure.com/search?q='],
  ['APKMirror', 'https://www.apkmirror.com/?post_type=app_release&searchtype=apk&s='],
  ['Uptodown', 'https://en.uptodown.com/android/search/'],
  ['Google Play', 'https://play.google.com/store/search?q=']
];
const mb = (n) => (n / 1024 / 1024).toFixed(1) + ' MB';
export default {
  name: 'games',
  commands: ['بحث', 'لعبة', 'تحميل', 'حالة', 'الغاء', 'إلغاء', 'مجلد'],
  async execute({ sock, from, text, command, m }) {
    if (command === 'بحث' || command === 'لعبة') {
      const query = text.replace(/^(بحث|لعبة)\s*/i, '').trim();
      if (!query) return sock.sendMessage(from, { text: 'كتب اسم اللعبة. مثال: !بحث GTA San Andreas' }, { quoted: m });
      const links = providers.map(([name, base]) => '• ' + name + ': ' + base + encodeURIComponent(query)).join('\n');
      return sock.sendMessage(from, { text: '🎮 نتائج البحث عن: ' + query + '\n\n' + links + '\n\nهاد روابط صفحات البحث. اختار الإصدار المناسب وتأكد من المصدر والتوافق.' }, { quoted: m });
    }
    if (command === 'مجلد') return sock.sendMessage(from, { text: '📁 مجلد الحفظ:\n' + getDownloadDirectory() + '\nإلى ما بانش، نفّذ termux-setup-storage.' }, { quoted: m });
    if (command === 'حالة') {
      const job = getJob(from);
      return sock.sendMessage(from, { text: job ? '📥 ' + job.name + '\nالحالة: ' + job.status + '\nتم تحميل: ' + mb(job.downloaded) + (job.total ? ' / ' + mb(job.total) : '') : 'ما كاين حتى تحميل مسجل.' }, { quoted: m });
    }
    if (command === 'الغاء' || command === 'إلغاء') {
      const ok = cancelJob(from);
      return sock.sendMessage(from, { text: ok ? 'طلبت إيقاف التحميل. الملف الجزئي غادي يبقى للاستكمال.' : 'ما كاينش تحميل خدام دابا.' }, { quoted: m });
    }
    const match = text.match(/^تحميل\s+(https:\/\/\S+)(?:\s+(.+))?$/i);
    if (!match) return sock.sendMessage(from, { text: 'استعمل: !تحميل https://رابط-مباشر/file.obb اسم-الملف. الرابط خاصو يكون مباشر.' }, { quoted: m });
    await sock.sendMessage(from, { text: '⏳ بدا التحميل. استعمل !حالة للتتبع.' }, { quoted: m });
    try {
      const result = await downloadFile(from, match[1], match[2] || '');
      await sock.sendMessage(from, { text: '✅ سالا التحميل\nالملف: ' + result.name + '\nالحجم: ' + mb(result.bytes) + '\nالمسار: ' + result.path }, { quoted: m });
    } catch (error) {
      await sock.sendMessage(from, { text: '⚠️ ' + error.message }, { quoted: m });
    }
  }
};
