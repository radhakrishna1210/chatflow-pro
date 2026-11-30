import axios from 'axios';

/**
 * Slack Notification Provider
 * Posts rich Block Kit messages to a Slack Incoming Webhook URL.
 */
export async function sendSlackNotification({ webhookUrl, title, body, link = null, meta = null }) {
  if (!webhookUrl) {
    console.log(`[Slack Mock] Alert "${title}":`, { body, link, meta });
    return { ok: true, mock: true };
  }

  const blocks = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `⚡ ${title}`.slice(0, 150),
        emoji: true,
      },
    },
  ];

  if (body) {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: body.slice(0, 3000),
      },
    });
  }

  if (link) {
    blocks.push({
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'View in Svann',
            emoji: true,
          },
          url: link,
          style: 'primary',
        },
      ],
    });
  }

  const payload = {
    text: `*${title}*\n${body || ''}`,
    blocks,
  };

  try {
    const res = await axios.post(webhookUrl, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 8000,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    const detail = err.response?.data || err.message;
    console.error('[Slack Error]', detail);
    throw new Error(`Slack webhook error: ${detail}`);
  }
}

export async function verifySlack(params = {}) {
  const url = params.webhookUrl || params.webhook_url;
  if (!url || !url.startsWith('https://hooks.slack.com/')) {
    return { ok: false, reason: 'Invalid Slack Incoming Webhook URL. Expected https://hooks.slack.com/...' };
  }
  return { ok: true, message: 'Slack webhook URL validated.' };
}
