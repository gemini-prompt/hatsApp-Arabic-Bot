export default {
  name: 'poll',
  commands: ['تصويت'],
  async execute({ sock, from, text, m }) {
    const parts = text.split('|').map((x) => x.trim()).filter(Boolean);
    if (parts.length < 3) {
      await sock.sendMessage(from, { text: 'الطريقة: !تصويت السؤال | الاختيار الأول | الاختيار الثاني' }, { quoted: m });
      return;
    }
    await sock.sendMessage(from, {
      poll: { name: parts[0].slice(0, 250), values: parts.slice(1, 13), selectableCount: 1 }
    }, { quoted: m });
  }
};
