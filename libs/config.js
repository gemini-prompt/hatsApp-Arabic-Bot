export const config = {
  botName: process.env.BOT_NAME || 'بوت الألعاب',
  prefix: process.env.BOT_PREFIX || '!',
  ownerNumber: (process.env.OWNER_NUMBER || '').replace(/\D/g, ''),
  ownerName: process.env.OWNER_NAME || 'المالك',
  downloadDir: process.env.DOWNLOAD_DIR || '',
  maxDownloadBytes: 12 * 1024 * 1024 * 1024,
  logLevel: process.env.LOG_LEVEL || 'warn'
};
export const ownerJid = config.ownerNumber ? config.ownerNumber + '@s.whatsapp.net' : '';
