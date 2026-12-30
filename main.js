import 'dotenv/config';
import path from 'node:path';
import * as baileys from '@itsukichan/baileys';
import pino from 'pino';
import NodeCache from 'node-cache';
import { config, ownerJid } from './libs/config.js';
import { extractMessageText, formatUptime } from './libs/helpers.js';
import { loadPlugins, runPlugins } from './libs/pluginLoader.js';
import { moderateMessage } from './libs/moderation.js';

const { makeWASocket, Browsers, DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion } = baileys;
const logger = pino({ level: config.logLevel });
const seen = new NodeCache({ stdTTL: 300 });
const warnings = new NodeCache({ stdTTL: 3600 });
const startedAt = Date.now();
let reconnecting = false;
let autoChatEnabled = config.autoChatEnabled;

async function startBot() {
  const plugins = await loadPlugins(path.resolve('plugins'));
  const { state, saveCreds } = await useMultiFileAuthState('./stiletto-session');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version, logger, auth: state, browser: Browsers.macOS('Chrome'),
    printQRInTerminal: false, syncFullHistory: false, markOnlineOnConnect: false
  });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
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
  if (!state.creds.registered) {
    if (!config.ownerNumber) {
      console.error('خاصك تعمّر OWNER_NUMBER فملف .env قبل الربط.');
    } else {
      setTimeout(async () => {
        try {
          const pairingCode = await sock.requestPairingCode(config.ownerNumber);
          console.log('كود ربط واتساب: ' + pairingCode);
          console.log('دخل لواتساب ← الأجهزة المرتبطة ← ربط جهاز ← الربط برقم الهاتف، ثم دخل الكود.');
        } catch (error) {
          console.error('تعذر إنشاء كود الربط:', error?.message || error);
        }
      }, 3000);
    }
  }
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const m of messages || []) {
      const isSelfChat = Boolean(ownerJid && m.key.remoteJid?.split(':')[0] === ownerJid);
      if (!m.message || (m.key.fromMe && !isSelfChat) || !m.key.remoteJid || seen.has(m.key.id)) continue;
      seen.set(m.key.id, true);
      const from = m.key.remoteJid;
      const sender = m.key.participant || from;
      const isGroup = from.endsWith('@g.us');
      const body = extractMessageText(m.message);
      const prefix = config.prefix;
      const isOwner = Boolean(ownerJid && sender.split(':')[0].split('@')[0] === config.ownerNumber);
      if (!body.startsWith(prefix)) {
        if (!isGroup && !from.endsWith('@broadcast') && !from.endsWith('@newsletter')) {
          const chatPlugin = plugins.find((p) => typeof p.onMessage === 'function');
          if (chatPlugin) {
            try {
              await chatPlugin.onMessage({ sock, from, sender, body, m, isGroup, isOwner, config, autoChatState: { enabled: autoChatEnabled } });
            } catch (error) {
              console.error('خطأ فالدردشة التلقائية:', error?.message || error);
            }
          }
        }
        continue;
      }
      const text = body.slice(prefix.length).trim();
      const [command, ...args] = text.split(/\s+/);
      const cmd = (command || '').toLowerCase();
      if (!cmd) continue;
      try {
        if (cmd === 'بوت' && isOwner) {
          const action = (args[0] || '').toLowerCase();
          if (['تشغيل', 'on'].includes(action)) autoChatEnabled = true;
          else if (['إيقاف', 'ايقاف', 'off'].includes(action)) autoChatEnabled = false;
          else {
            await sock.sendMessage(from, { text: 'استعمل: !بوت تشغيل أو !بوت إيقاف' }, { quoted: m });
            continue;
          }
          await sock.sendMessage(from, { text: autoChatEnabled ? '✅ الرد التلقائي تشغّل.' : '⏸️ الرد التلقائي توقف.' }, { quoted: m });
          continue;
        }
        let groupMetadata = null;
        let isAdmin = false;
        if (isGroup) {
          groupMetadata = await sock.groupMetadata(from);
          const participant = groupMetadata.participants.find((p) => p.id === sender || p.id?.split(':')[0] === sender.split(':')[0]);
          isAdmin = Boolean(participant?.admin);
        }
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
