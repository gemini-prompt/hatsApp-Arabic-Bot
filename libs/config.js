export const config = {
  botName: process.env.BOT_NAME || 'بوت واتساب',
  prefix: process.env.BOT_PREFIX || '!',
  ownerNumber: (process.env.OWNER_NUMBER || '').replace(/\\D/g, ''),
  ownerName: process.env.OWNER_NAME || 'المالك',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  logLevel: process.env.LOG_LEVEL || 'warn'
};
export const ownerJid = config.ownerNumber ? config.ownerNumber + '@s.whatsapp.net' : '';
