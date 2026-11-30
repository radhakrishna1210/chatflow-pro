import axios from 'axios';

/**
 * SendGrid Email Provider
 * Uses SendGrid v3 Mail Send REST API.
 */
export async function sendSendGridEmail({ apiKey, fromEmail, fromName = 'Svann', to, subject, html, text }) {
  if (!apiKey) {
    console.log(`[SendGrid Mock] Email sent to ${to}: "${subject}" (From: ${fromEmail || 'default'})`);
    return { ok: true, mock: true, messageId: `sg_mock_${Date.now()}` };
  }

  const recipients = (Array.isArray(to) ? to : [to]).map((email) => ({ email: email.trim() }));
  const contents = [];
  if (text) contents.push({ type: 'text/plain', value: text });
  if (html) contents.push({ type: 'text/html', value: html });
  if (contents.length === 0) contents.push({ type: 'text/plain', value: '' });

  const payload = {
    personalizations: [{ to: recipients }],
    from: {
      email: fromEmail,
      name: fromName,
    },
    subject,
    content: contents,
  };

  try {
    const res = await axios.post('https://api.sendgrid.com/v3/mail/send', payload, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    return {
      ok: true,
      messageId: res.headers['x-message-id'] || 'sendgrid_sent',
    };
  } catch (err) {
    const errorDetail = err.response?.data?.errors?.[0]?.message || err.message;
    console.error('[SendGrid Error]', errorDetail);
    throw new Error(`SendGrid API error: ${errorDetail}`);
  }
}

export async function verifySendGrid({ apiKey, fromEmail }) {
  if (!apiKey) return { ok: false, reason: 'SendGrid API Key is required' };
  if (!fromEmail || !fromEmail.includes('@')) return { ok: false, reason: 'Valid From Email address is required' };
  return { ok: true, message: 'SendGrid configuration validated.' };
}
