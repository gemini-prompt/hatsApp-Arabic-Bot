export default {
  name: 'group',
  commands: ['قواعد', 'منشن'],
  async execute({ sock, from, command, isGroup, isAdmin, isOwner, groupMetadata, m }) {
    if (command === 'قواعد') {
      await sock.sendMessage(from, { text: '📜 قوانين المجموعة\n1. الاحترام المتبادل.\n2. ممنوع السبام.\n3. ممنوع نشر الروابط بلا إذن.\n4. احترم قرارات المشرفين.' }, { quoted: m });
      return;
    }
    if (!isGroup) {
      await sock.sendMessage(from, { text: 'هاد الأمر خدام غير فالمجموعات.' }, { quoted: m });
      return;
    }
    if (!isAdmin && !isOwner) {
      await sock.sendMessage(from, { text: 'هاد الأمر خاص بالمشرفين.' }, { quoted: m });
      return;
    }
    const members = (groupMetadata?.participants || []).map((x) => x.id);
    const body = members.map((id) => '@' + id.split('@')[0]).join(' ');
    await sock.sendMessage(from, { text: '📢 تنبيه لجميع الأعضاء:\n' + body, mentions: members }, { quoted: m });
  }
};
