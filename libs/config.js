export const config = {
  botName: process.env.BOT_NAME || 'بوت الألعاب',
  prefix: process.env.BOT_PREFIX || '!',
  ownerNumber: (process.env.OWNER_NUMBER || '').replace(/\D/g, ''),
  ownerName: process.env.OWNER_NAME || 'المالك',
  downloadDir: process.env.DOWNLOAD_DIR || '',
  maxDownloadBytes: 12 * 1024 * 1024 * 1024,
  logLevel: process.env.LOG_LEVEL || 'warn',
  autoChatEnabled: (process.env.AUTO_CHAT_ENABLED || 'true').toLowerCase() === 'true',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiChatModel: process.env.GEMINI_CHAT_MODEL || 'gemini-3.8-flash'
};
export const ownerJid = config.ownerNumber ? config.ownerNumber + '@s.whatsapp.net' : '';
