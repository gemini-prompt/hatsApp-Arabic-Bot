import 'dotenv/config';
import path from 'node:path';
import pkg from '@itsukichan/baileys';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import NodeCache from 'node-cache';
import { config, ownerJid } from './libs/config.js';
import { extractMessageText, formatUptime } from './libs/helpers.js';
import { loadPlugins, runPlugins } from './libs/pluginLoader.js';
import { moderateMessage } from './libs/moderation.js';

const { default: makeWASocket, Browsers, DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion } = pkg;
const logger = pino({ level: config.logLevel });
const seen = new NodeCache({ stdTTL: 300 });
const warnings = new NodeCache({ stdTTL: 3600 });
const startedAt = Date.now();
let reconnecting = false;

async function startBot() {
  const plugins = await loadPlugins(path.resolve('plugins'));
  const { state, saveCreds } = await useMultiFileAuthState('./stiletto-session');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version, logger, auth: state, browser: Browsers.macOS('Chrome'),
    printQRInTerminal: false, syncFullHistory: false, markOnlineOnConnect: false
  });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.log('امسح QR من واتساب ← الأجهزة المرتبطة:');
      qrcode.generate(qr, { small: true });
    }
    if (connection === 'open') {
      reconnecting = false;
      console.log(config.botName + ' متصل. الإضافات: ' + plugins.map((p) => p.name).join(', '));
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut && !reconnecting) {
        reconnecting = true;
        setTimeout(() => startBot().catch(console.error), 5000);
      } else if (code === DisconnectReason.loggedOut) {
        console.log('تم تسجيل الخروج. احذف مجلد stiletto-session وأعد الربط إذا احتجت.');
      }
    }
  });
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const m of messages || []) {
      if (!m.message || m.key.fromMe || !m.key.remoteJid || seen.has(m.key.id)) continue;
      seen.set(m.key.id, true);
      const from = m.key.remoteJid;
      const sender = m.key.participant || from;
      const isGroup = from.endsWith('@g.us');
      const body = extractMessageText(m.message);
      const prefix = config.prefix;
      if (!body.startsWith(prefix)) continue;
      const text = body.slice(prefix.length).trim();
      const [command, ...args] = text.split(/\\s+/);
      const cmd = (command || '').toLowerCase();
      if (!cmd) continue;
      try {
        let groupMetadata = null;
        let isAdmin = false;
        if (isGroup) {
          groupMetadata = await sock.groupMetadata(from);
          const participant = groupMetadata.participants.find((p) => p.id === sender);
          isAdmin = Boolean(participant?.admin);
        }
        const isOwner = Boolean(ownerJid && sender === ownerJid);
        if (await moderateMessage({ sock, chat: from, sender, text, isAdmin, isOwner, warnings, quoted: m })) continue;
        await runPlugins(plugins, cmd, {
          sock, from, sender, m, text, command: cmd, args,
          config, isOwner, isGroup, isAdmin, groupMetadata,
          uptime: formatUptime(startedAt)
        });
      } catch (error) {
        console.error('خطأ فمعالجة الرسالة:', error?.message || error);
        await sock.sendMessage(from, { text: 'وقع خطأ أثناء تنفيذ الأمر.' }, { quoted: m });
      }
    }
  });
}
startBot().catch((error) => {
  console.error('تعذر تشغيل البوت:', error);
  process.exitCode = 1;
});
