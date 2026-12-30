export default {
  name: 'utility',
  commands: ['ping', 'وقت', 'time', 'uptime'],
  async execute({ sock, from, command, m, uptime }) {
    if (command === 'ping') {
      await sock.sendMessage(from, { text: '🏓 البوت خدام!\nمدة التشغيل: ' + uptime }, { quoted: m });
      return;
    }
    if (command === 'وقت' || command === 'time') {
      await sock.sendMessage(from, { text: '🕒 ' + new Date().toLocaleString('ar-MA', { timeZone: 'Africa/Casablanca' }) }, { quoted: m });
      return;
    }
    await sock.sendMessage(from, { text: '⏱️ مدة التشغيل: ' + uptime }, { quoted: m });
  }
};
