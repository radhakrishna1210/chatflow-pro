import axios from 'axios';

/**
 * Google Chat Notification Provider
 * Posts rich cards / text messages to Google Chat Incoming Webhook URL.
 */
export async function sendGoogleChatNotification({ webhookUrl, title, body, link = null, meta = null }) {
  if (!webhookUrl) {
    console.log(`[Google Chat Mock] Alert "${title}":`, { body, link, meta });
    return { ok: true, mock: true };
  }

  const widgets = [];
  if (body) {
    widgets.push({
      textParagraph: {
        text: body.slice(0, 4000),
      },
    });
  }

  if (link) {
    widgets.push({
      buttonList: {
        buttons: [
          {
            text: 'View in Svann',
            onClick: {
              openLink: {
                url: link,
              },
            },
          },
        ],
      },
    });
  }

  const payload = {
    cardsV2: [
      {
        cardId: 'svannAlertCard',
        card: {
          header: {
            title: `⚡ ${title}`.slice(0, 100),
            subtitle: 'Svann Notification',
          },
          sections: [
            {
              widgets,
            },
          ],
        },
      },
    ],
  };

  try {
    const res = await axios.post(webhookUrl, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 8000,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    const detail = err.response?.data || err.message;
    console.error('[Google Chat Error]', detail);
    throw new Error(`Google Chat webhook error: ${typeof detail === 'object' ? JSON.stringify(detail) : detail}`);
  }
}

export async function verifyGoogleChat(params = {}) {
  const url = params.webhookUrl || params.webhook_url;
  if (!url || !url.startsWith('https://chat.googleapis.com/')) {
    return { ok: false, reason: 'Invalid Google Chat Webhook URL. Expected https://chat.googleapis.com/...' };
  }
  return { ok: true, message: 'Google Chat webhook URL validated.' };
}
