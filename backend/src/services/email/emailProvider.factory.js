import { prisma } from '../../lib/prisma.js';
import { decrypt } from '../../lib/encryption.js';
import { sendMail } from '../../lib/mailer.js';
import { sendSendGridEmail, verifySendGrid } from './sendgrid.provider.js';
import { sendResendEmail, verifyResend } from './resend.provider.js';
import { sendSesEmail, verifySes } from './ses.provider.js';

/**
 * Resolves configured email credentials for a workspace (or null if none)
 */
async function getWorkspaceEmailConfig(workspaceId) {
  if (!workspaceId) return null;

  const integrations = await prisma.workspaceIntegration.findMany({
    where: {
      workspaceId,
      provider: { in: ['sendgrid', 'resend', 'amazon-ses'] },
      status: 'CONNECTED',
    },
  });

  for (const intg of integrations) {
    if (!intg.encryptedCredentials) continue;
    try {
      const creds = JSON.parse(decrypt(intg.encryptedCredentials));
      return { provider: intg.provider, credentials: creds };
    } catch (e) {
      console.warn(`[EmailFactory] Failed to decrypt credentials for ${intg.provider}:`, e.message);
    }
  }

  return null;
}

/**
 * Unified email sending function that routes to the workspace's active provider
 * or falls back to standard SMTP.
 */
export async function sendEmailWithProvider({ workspaceId = null, to, subject, html, text }) {
  const wsConfig = await getWorkspaceEmailConfig(workspaceId);

  if (wsConfig) {
    const { provider, credentials } = wsConfig;
    if (provider === 'sendgrid') {
      return sendSendGridEmail({
        apiKey: credentials.api_key,
        fromEmail: credentials.from_email,
        fromName: credentials.from_name,
        to,
        subject,
        html,
        text,
      });
    }
    if (provider === 'resend') {
      return sendResendEmail({
        apiKey: credentials.api_key,
        fromEmail: credentials.from_email,
        to,
        subject,
        html,
        text,
      });
    }
    if (provider === 'amazon-ses') {
      return sendSesEmail({
        accessKeyId: credentials.access_key_id,
        secretAccessKey: credentials.secret_access_key,
        region: credentials.region,
        fromEmail: credentials.from_email,
        to,
        subject,
        html,
        text,
      });
    }
  }

  // Default fallback: Nodemailer SMTP
  return sendMail({ to, subject, html, text });
}

/**
 * Validates a given email provider configuration
 */
export async function verifyEmailProvider(provider, credentials) {
  if (provider === 'sendgrid') {
    return verifySendGrid({ apiKey: credentials?.api_key, fromEmail: credentials?.from_email });
  }
  if (provider === 'resend') {
    return verifyResend({ apiKey: credentials?.api_key, fromEmail: credentials?.from_email });
  }
  if (provider === 'amazon-ses') {
    return verifySes({
      accessKeyId: credentials?.access_key_id,
      secretAccessKey: credentials?.secret_access_key,
      region: credentials?.region,
      fromEmail: credentials?.from_email,
    });
  }
  return { ok: false, reason: `Unknown email provider: ${provider}` };
}
