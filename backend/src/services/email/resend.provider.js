import axios from 'axios';

/**
 * Resend Email Provider
 * Uses Resend REST API for fast transactional emails.
 */
export async function sendResendEmail({ apiKey, fromEmail, to, subject, html, text }) {
  if (!apiKey) {
    console.log(`[Resend Mock] Email sent to ${to}: "${subject}" (From: ${fromEmail || 'default'})`);
    return { ok: true, mock: true, messageId: `resend_mock_${Date.now()}` };
  }

  const recipients = Array.isArray(to) ? to : [to];

  const payload = {
    from: fromEmail,
    to: recipients,
    subject,
    html: html || undefined,
    text: text || undefined,
  };

  try {
    const res = await axios.post('https://api.resend.com/emails', payload, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    return {
      ok: true,
      messageId: res.data?.id || 'resend_sent',
    };
  } catch (err) {
    const errorDetail = err.response?.data?.message || err.message;
    console.error('[Resend Error]', errorDetail);
    throw new Error(`Resend API error: ${errorDetail}`);
  }
}

export async function verifyResend({ apiKey, fromEmail }) {
  if (!apiKey) return { ok: false, reason: 'Resend API Key is required' };
  if (!fromEmail || !fromEmail.includes('@')) return { ok: false, reason: 'Valid From Email address is required' };
  return { ok: true, message: 'Resend configuration validated.' };
}
