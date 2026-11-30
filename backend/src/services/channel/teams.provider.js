import axios from 'axios';

/**
 * Microsoft Teams Notification Provider
 * Posts Adaptive Card 1.4 payloads to a Microsoft Teams Incoming Webhook URL.
 */
export async function sendTeamsNotification({ webhookUrl, title, body, link = null, meta = null }) {
  if (!webhookUrl) {
    console.log(`[Teams Mock] Alert "${title}":`, { body, link, meta });
    return { ok: true, mock: true };
  }

  const cardBody = [
    {
      type: 'TextBlock',
      size: 'Medium',
      weight: 'Bolder',
      text: `📢 ${title}`,
      wrap: true,
    },
  ];

  if (body) {
    cardBody.push({
      type: 'TextBlock',
      text: body,
      wrap: true,
    });
  }

  const actions = [];
  if (link) {
    actions.push({
      type: 'Action.OpenUrl',
      title: 'Open in Svann',
      url: link,
    });
  }

  const payload = {
    type: 'message',
    attachments: [
      {
        contentType: 'application/vnd.microsoft.card.adaptive',
        contentUrl: null,
        content: {
          $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
          type: 'AdaptiveCard',
          version: '1.4',
          body: cardBody,
          actions,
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
    console.error('[Teams Error]', detail);
    throw new Error(`Teams webhook error: ${detail}`);
  }
}

export async function verifyTeams(params = {}) {
  const url = params.webhookUrl || params.webhook_url;
  if (!url || !url.includes('webhook.office.com')) {
    return { ok: false, reason: 'Invalid Teams Webhook URL. Expected an Office 365 / Teams webhook URL.' };
  }
  return { ok: true, message: 'Teams webhook URL validated.' };
}
