import { prisma } from '../../lib/prisma.js';
import { decrypt } from '../../lib/encryption.js';
import { sendSlackNotification } from './slack.provider.js';
import { sendTeamsNotification } from './teams.provider.js';
import { sendGoogleChatNotification } from './googlechat.provider.js';
import { sendTelegramNotification } from './telegram.provider.js';
import { sendDiscordNotification } from './discord.provider.js';
import { sendMattermostNotification } from './mattermost.provider.js';

const CHANNEL_PROVIDERS = ['slack', 'ms-teams', 'google-chat', 'telegram', 'discord', 'mattermost'];

/**
 * Dispatches a notification to all configured team channels
 * (Slack / MS Teams / Google Chat / Telegram / Discord / Mattermost)
 * for the specified workspace.
 */
export async function dispatchToTeamChannels(workspaceId, { title, body = null, link = null, meta = null }) {
  if (!workspaceId || !title) return;

  try {
    const integrations = await prisma.workspaceIntegration.findMany({
      where: {
        workspaceId,
        provider: { in: CHANNEL_PROVIDERS },
        status: 'CONNECTED',
      },
    });

    if (!integrations || integrations.length === 0) return;

    await Promise.allSettled(
      integrations.map(async (intg) => {
        if (!intg.encryptedCredentials) return;
        try {
          const creds = JSON.parse(decrypt(intg.encryptedCredentials));
          if (intg.provider === 'slack' && creds.webhook_url) {
            await sendSlackNotification({ webhookUrl: creds.webhook_url, title, body, link, meta });
          } else if (intg.provider === 'ms-teams' && creds.webhook_url) {
            await sendTeamsNotification({ webhookUrl: creds.webhook_url, title, body, link, meta });
          } else if (intg.provider === 'google-chat' && creds.webhook_url) {
            await sendGoogleChatNotification({ webhookUrl: creds.webhook_url, title, body, link, meta });
          } else if (intg.provider === 'telegram' && creds.bot_token && creds.chat_id) {
            await sendTelegramNotification({ botToken: creds.bot_token, chatId: creds.chat_id, title, body, link, meta });
          } else if (intg.provider === 'discord' && creds.webhook_url) {
            await sendDiscordNotification({ webhookUrl: creds.webhook_url, title, body, link, meta });
          } else if (intg.provider === 'mattermost' && creds.webhook_url) {
            await sendMattermostNotification({ webhookUrl: creds.webhook_url, channelName: creds.channel_name, title, body, link, meta });
          }
        } catch (err) {
          console.error(`[ChannelNotification] Failed to dispatch to ${intg.provider}:`, err.message);
        }
      })
    );
  } catch (err) {
    console.error('[ChannelNotification] Error fetching channel integrations:', err.message);
  }
}
