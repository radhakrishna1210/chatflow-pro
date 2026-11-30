import nodemailer from 'nodemailer';

/**
 * Amazon SES Provider
 * Connects to Amazon SES using SES SMTP endpoint or IAM credentials.
 */
export async function sendSesEmail({ accessKeyId, secretAccessKey, region = 'us-east-1', fromEmail, to, subject, html, text }) {
  if (!accessKeyId || !secretAccessKey) {
    console.log(`[Amazon SES Mock] Email sent to ${to}: "${subject}" (Region: ${region}, From: ${fromEmail || 'default'})`);
    return { ok: true, mock: true, messageId: `ses_mock_${Date.now()}` };
  }

  const transporter = nodemailer.createTransport({
    host: `email-smtp.${region}.amazonaws.com`,
    port: 465,
    secure: true,
    auth: {
      user: accessKeyId,
      pass: secretAccessKey,
    },
  });

  const mailOptions = {
    from: fromEmail,
    to: Array.isArray(to) ? to.join(', ') : to,
    subject,
    html: html || undefined,
    text: text || undefined,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return {
      ok: true,
      messageId: info.messageId || 'ses_sent',
    };
  } catch (err) {
    console.error('[Amazon SES Error]', err.message);
    throw new Error(`Amazon SES error: ${err.message}`);
  }
}

export async function verifySes({ accessKeyId, secretAccessKey, region = 'us-east-1', fromEmail }) {
  if (!accessKeyId) return { ok: false, reason: 'AWS Access Key ID is required' };
  if (!secretAccessKey) return { ok: false, reason: 'AWS Secret Access Key is required' };
  if (!fromEmail || !fromEmail.includes('@')) return { ok: false, reason: 'Verified From Email address is required' };

  try {
    const transporter = nodemailer.createTransport({
      host: `email-smtp.${region}.amazonaws.com`,
      port: 465,
      secure: true,
      auth: {
        user: accessKeyId,
        pass: secretAccessKey,
      },
    });
    await transporter.verify();
    return { ok: true, message: 'Amazon SES connection verified.' };
  } catch (err) {
    return { ok: false, reason: `Amazon SES verification failed: ${err.message}` };
  }
}
