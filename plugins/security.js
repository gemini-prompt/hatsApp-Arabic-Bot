import { lookup } from 'node:dns/promises';
import { domainToASCII } from 'node:url';
import net from 'node:net';

function isPrivateIPv4(ip) {
  const p = ip.split('.').map(Number);
  return p.length === 4 && (
    p[0] === 10 || p[0] === 127 || p[0] === 0 ||
    (p[0] === 169 && p[1] === 254) ||
    (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168) || p[0] >= 224
  );
}
function privateAddress(ip) {
  if (net.isIPv4(ip)) return isPrivateIPv4(ip);
  if (net.isIPv6(ip)) return ip === '::1' || ip === '::' || ip.toLowerCase().startsWith('fc') || ip.toLowerCase().startsWith('fd') || ip.toLowerCase().startsWith('fe80:');
  return false;
}
function cleanDomain(input) {
  let value = input.trim().replace(/^https?:\/\//i, '').split(/[/?#]/)[0].replace(/:\d+$/, '');
  if (!value || value.includes('@')) throw new Error('دخل اسم نطاق صحيح بلا اسم مستخدم أو كلمة مرور.');
  const ascii = domainToASCII(value.toLowerCase());
  if (!ascii || ascii.length > 253 || !ascii.includes('.')) throw new Error('اسم النطاق غير صالح.');
  return ascii;
}
export default {
  name: 'safe-network-tools',
  commands: ['فحص', 'dns'],
  async execute({ sock, from, text, command, m }) {
    const input = text.replace(/^(فحص|dns)\s*/i, '').trim();
    if (!input) return sock.sendMessage(from, { text: 'استعمل: !فحص https://example.com أو !dns example.com' }, { quoted: m });
    try {
      const host = cleanDomain(input);
      if (command === 'dns') {
        const records = await lookup(host, { all: true, verbatim: true });
        const lines = records.map((r) => r.address + (privateAddress(r.address) ? ' (عنوان خاص)' : ''));
        return sock.sendMessage(from, { text: '🔎 DNS: ' + host + '\n' + lines.join('\n') }, { quoted: m });
      }
      let parsed;
      try { parsed = new URL(input.includes('://') ? input : 'https://' + input); }
      catch { throw new Error('الرابط ما تقراش بشكل صحيح.'); }
      const flags = [];
      if (parsed.protocol !== 'https:') flags.push('الرابط ما كيستعملش HTTPS.');
      if (parsed.username || parsed.password) flags.push('الرابط فيه بيانات دخول مخفية.');
      if (host.startsWith('xn--') || host.includes('xn--')) flags.push('النطاق فيه أحرف دولية محوّلة (Punycode)، تحقق من الاسم بعناية.');
      if (/\d{1,3}(?:\.\d{1,3}){3}/.test(host)) flags.push('الرابط يستعمل عنوان IP مباشرة.');
      if (!flags.length) flags.push('ما بانوش مؤشرات سطحية واضحة، لكن هاد الفحص ما كيضمنش أن الموقع آمن.');
      return sock.sendMessage(from, { text: '🛡️ فحص أولي فقط: ' + host + '\n' + flags.map((x) => '• ' + x).join('\n') }, { quoted: m });
    } catch (error) {
      return sock.sendMessage(from, { text: '⚠️ ' + error.message }, { quoted: m });
    }
  }
};
