import { lookup } from 'node:dns/promises';
import { domainToASCII } from 'node:url';
import net from 'node:net';
import tls from 'node:tls';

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
  const value = input.trim().replace(/^https?:\/\//i, '').split(/[/?#]/)[0].replace(/:\d+$/, '');
  if (!value || value.includes('@')) throw new Error('دخل اسم نطاق صحيح بلا اسم مستخدم أو كلمة مرور.');
  const ascii = domainToASCII(value.toLowerCase());
  if (!ascii || ascii.length > 253 || !ascii.includes('.')) throw new Error('اسم النطاق غير صالح.');
  return ascii;
}
export default {
  name: 'safe-network-tools',
  commands: ['فحص', 'dns', 'ssl', 'منافذ'],
  async execute({ sock, from, text, command, m, isOwner }) {\n    if (!isOwner) return sock.sendMessage(from, { text: 'هاد أدوات الشبكة مخصصة لمالك البوت فقط.' }, { quoted: m });
    const input = text.replace(/^(فحص|dns|ssl|منافذ)\s*/i, '').trim();
    if (!input) return sock.sendMessage(from, { text: 'استعمل: !فحص https://example.com أو !dns example.com أو !ssl example.com أو !منافذ 192.168.1.1' }, { quoted: m });
    try {
      if (command === 'منافذ') {
        if (!net.isIPv4(input) || !privateAddress(input)) throw new Error('فحص المنافذ مسموح هنا غير بعنوان IPv4 خاص داخل شبكتك المحلية.');
        const ports = [22, 53, 80, 443, 445, 554, 8080, 8443];
        const results = await Promise.all(ports.map((port) => new Promise((resolve) => {
          const socket = net.createConnection({ host: input, port });
          let done = false;
          const finish = (open) => { if (done) return; done = true; socket.destroy(); resolve({ port, open }); };
          socket.setTimeout(900, () => finish(false));
          socket.once('connect', () => finish(true));
          socket.once('error', () => finish(false));
        })));
        const open = results.filter((r) => r.open).map((r) => r.port);
        return sock.sendMessage(from, { text: '🔐 فحص محدود لشبكتك المحلية: ' + input + '\nالمنافذ المفتوحة: ' + (open.length ? open.join(', ') : 'ما بان حتى منفذ من اللائحة') + '\nاللائحة المفحوصة: ' + ports.join(', ') }, { quoted: m });
      }
      if (command === 'ssl') {
        const host = cleanDomain(input);
        const details = await new Promise((resolve, reject) => {
          const socket = tls.connect({ host, port: 443, servername: host, rejectUnauthorized: true, timeout: 7000 }, () => {
            const cert = socket.getPeerCertificate();
            resolve({ authorized: socket.authorized, protocol: socket.getProtocol(), subject: cert.subject?.CN || cert.subject?.O || 'غير معروف', issuer: cert.issuer?.CN || cert.issuer?.O || 'غير معروف', expires: cert.valid_to || 'غير معروف' });
            socket.end();
          });
          socket.once('timeout', () => { socket.destroy(); reject(new Error('انتهت مهلة اتصال TLS.')); });
          socket.once('error', (error) => reject(new Error('فشل التحقق من TLS: ' + error.code)));
        });
        return sock.sendMessage(from, { text: '🔒 شهادة SSL/TLS: ' + host + '\nالحالة: ' + (details.authorized ? 'موثوقة' : 'غير موثوقة') + '\nالبروتوكول: ' + details.protocol + '\nالاسم: ' + details.subject + '\nالجهة: ' + details.issuer + '\nتنتهي: ' + details.expires }, { quoted: m });
      }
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
