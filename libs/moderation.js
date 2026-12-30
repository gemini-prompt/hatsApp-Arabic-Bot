const LINK_PATTERN = /(https?:\\/\\/|www\\.|chat\\.whatsapp\\.com\\/)/i;
export async function moderateMessage({ sock, chat, sender, text, isAdmin, isOwner, warnings, quoted }) {
  if (!chat.endsWith('@g.us') || !text || isAdmin || isOwner || !LINK_PATTERN.test(text)) return false;
  const count = (warnings.get(sender) || 0) + 1;
  warnings.set(sender, count, 3600);
  await sock.sendMessage(chat, {
    text: count === 1
      ? '⚠️ تنبيه: الروابط ممنوعة هنا. هادي غير رسالة تحذيرية.'
      : '⚠️ سبق تنبيهك بخصوص الروابط. المرجو احترام قوانين المجموعة.'
  }, { quoted });
  return true;
}
