import axios from 'axios';

/**
 * Telegram Notification Provider
 * Posts alerts to Telegram group / channel using Telegram Bot API.
 */
export async function sendTelegramNotification({ botToken, chatId, title, body = null, link = null, meta = null }) {
  if (!botToken || !chatId) {
    console.log(`[Telegram Mock] Alert "${title}" to chat ${chatId}:`, { body, link, meta });
    return { ok: true, mock: true };
  }

  let text = `⚡ <b>${title}</b>\n\n`;
  if (body) text += `${body}\n\n`;
  if (link) text += `<a href="${link}">View in Svann</a>`;

  const payload = {
    chat_id: chatId,
    text: text.trim(),
    parse_mode: 'HTML',
    disable_web_page_preview: false,
  };

  try {
    const res = await axios.post(`https://api.telegram.org/bot${botToken}/sendMessage`, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 8000,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    const detail = err.response?.data?.description || err.message;
    console.error('[Telegram Error]', detail);
    throw new Error(`Telegram error: ${detail}`);
  }
}

export async function verifyTelegram(params = {}) {
  const token = params.botToken || params.bot_token;
  const cid = params.chatId || params.chat_id;
  if (!token || token.trim().length < 15) {
    return { ok: false, reason: 'Valid Telegram Bot Token is required (from @BotFather).' };
  }
  if (!cid || String(cid).trim().length === 0) {
    return { ok: false, reason: 'Telegram Chat ID / Channel ID is required.' };
  }
  return { ok: true, message: 'Telegram configuration validated.' };
}
