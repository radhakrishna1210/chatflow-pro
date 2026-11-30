import axios from 'axios';

/**
 * Mattermost Notification Provider
 * Posts alerts to Mattermost channel via Incoming Webhook (Slack compatible format).
 */
export async function sendMattermostNotification({ webhookUrl, title, body = null, link = null, channelName = null, meta = null }) {
  if (!webhookUrl) {
    console.log(`[Mattermost Mock] Alert "${title}":`, { body, link, meta });
    return { ok: true, mock: true };
  }

  let text = `### ⚡ ${title}\n\n`;
  if (body) text += `${body}\n\n`;
  if (link) text += `[View in Svann](${link})`;

  const payload = {
    username: 'Svann Alerts',
    icon_emoji: ':bell:',
    text: text.trim(),
    ...(channelName ? { channel: channelName.replace(/^#/, '') } : {}),
  };

  try {
    const res = await axios.post(webhookUrl, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 8000,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    const detail = err.response?.data || err.message;
    console.error('[Mattermost Error]', detail);
    throw new Error(`Mattermost webhook error: ${typeof detail === 'object' ? JSON.stringify(detail) : detail}`);
  }
}

export async function verifyMattermost(params = {}) {
  const url = params.webhookUrl || params.webhook_url;
  if (!url || !url.startsWith('http')) {
    return { ok: false, reason: 'Valid Mattermost Incoming Webhook URL is required.' };
  }
  return { ok: true, message: 'Mattermost webhook URL validated.' };
}
