import axios from 'axios';

/**
 * Discord Notification Provider
 * Posts rich Embeds to Discord channel via Incoming Webhook.
 */
export async function sendDiscordNotification({ webhookUrl, title, body = null, link = null, meta = null }) {
  if (!webhookUrl) {
    console.log(`[Discord Mock] Alert "${title}":`, { body, link, meta });
    return { ok: true, mock: true };
  }

  const embed = {
    title: `⚡ ${title}`.slice(0, 256),
    description: body ? body.slice(0, 4000) : undefined,
    color: 0x5865F2, // Discord Blurple
    timestamp: new Date().toISOString(),
    footer: { text: 'Svann Alerts' },
  };

  if (link) {
    embed.url = link;
  }

  const payload = {
    username: 'Svann Alerts',
    embeds: [embed],
  };

  try {
    const res = await axios.post(webhookUrl, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 8000,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    const detail = err.response?.data?.message || err.message;
    console.error('[Discord Error]', detail);
    throw new Error(`Discord webhook error: ${detail}`);
  }
}

export async function verifyDiscord(params = {}) {
  const url = params.webhookUrl || params.webhook_url;
  if (!url || (!url.startsWith('https://discord.com/api/webhooks/') && !url.startsWith('https://discordapp.com/api/webhooks/'))) {
    return { ok: false, reason: 'Invalid Discord Webhook URL. Expected https://discord.com/api/webhooks/...' };
  }
  return { ok: true, message: 'Discord webhook URL validated.' };
}
