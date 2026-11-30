import test from 'node:test';
import assert from 'node:assert/strict';

import { pricingForCatalogId } from '../config/integrationCatalog.js';
import { sendGoogleChatNotification, verifyGoogleChat } from './channel/googlechat.provider.js';
import { sendTelegramNotification, verifyTelegram } from './channel/telegram.provider.js';
import { sendDiscordNotification, verifyDiscord } from './channel/discord.provider.js';
import { sendMattermostNotification, verifyMattermost } from './channel/mattermost.provider.js';
import { sendGupshupMessage, verifyGupshup } from './sms/gupshup.service.js';
import { trackInteraktUser, sendInteraktNotification, verifyInterakt } from './crm/interakt.service.js';
import { sendWatiTemplateMessage, verifyWati } from './crm/wati.service.js';

test('Integration Catalog includes all 7 Batch 2 integrations as free', () => {
  const batch2 = ['google-chat', 'telegram', 'discord', 'mattermost', 'gupshup', 'interakt', 'wati'];
  for (const id of batch2) {
    assert.equal(pricingForCatalogId(id), 'free', `Expected ${id} to be free`);
  }
});

test('Google Chat: Mock mode sends alert and validates webhook URL', async () => {
  const mockRes = await sendGoogleChatNotification({
    webhookUrl: null,
    title: 'Test Google Chat',
    body: 'Notification content',
  });
  assert.equal(mockRes.ok, true);
  assert.equal(mockRes.mock, true);

  const invalid = await verifyGoogleChat({ webhookUrl: 'https://invalid.com' });
  assert.equal(invalid.ok, false);

  const valid = await verifyGoogleChat({ webhookUrl: 'https://chat.googleapis.com/v1/spaces/AAAA/messages?key=123&token=456' });
  assert.equal(valid.ok, true);
});

test('Telegram: Mock mode sends alert and validates credentials', async () => {
  const mockRes = await sendTelegramNotification({
    botToken: null,
    chatId: null,
    title: 'Test Telegram',
    body: 'Notification content',
  });
  assert.equal(mockRes.ok, true);
  assert.equal(mockRes.mock, true);

  const invalid = await verifyTelegram({ botToken: 'short', chatId: '' });
  assert.equal(invalid.ok, false);

  const valid = await verifyTelegram({ botToken: '1234567890:ABCdefGHIjklMNOpqrSTUvwxYZ', chatId: '-100123456789' });
  assert.equal(valid.ok, true);
});

test('Discord: Mock mode sends alert and validates webhook URL', async () => {
  const mockRes = await sendDiscordNotification({
    webhookUrl: null,
    title: 'Test Discord',
    body: 'Notification content',
  });
  assert.equal(mockRes.ok, true);
  assert.equal(mockRes.mock, true);

  const invalid = await verifyDiscord({ webhookUrl: 'https://invalid.com/hooks' });
  assert.equal(invalid.ok, false);

  const valid = await verifyDiscord({ webhookUrl: 'https://discord.com/api/webhooks/123456789/abcdefghijklmnopqrstuv' });
  assert.equal(valid.ok, true);
});

test('Mattermost: Mock mode sends alert and validates webhook URL', async () => {
  const mockRes = await sendMattermostNotification({
    webhookUrl: null,
    title: 'Test Mattermost',
    body: 'Notification content',
  });
  assert.equal(mockRes.ok, true);
  assert.equal(mockRes.mock, true);

  const invalid = await verifyMattermost({ webhookUrl: '' });
  assert.equal(invalid.ok, false);

  const valid = await verifyMattermost({ webhookUrl: 'https://mattermost.mycompany.com/hooks/xyz123' });
  assert.equal(valid.ok, true);
});

test('Gupshup: Mock mode sends WhatsApp/SMS message and validates config', async () => {
  const mockRes = await sendGupshupMessage({
    apiKey: null,
    appName: null,
    destination: '+919999999999',
    message: 'Hello via Gupshup',
  });
  assert.equal(mockRes.ok, true);
  assert.equal(mockRes.mock, true);

  const invalid = await verifyGupshup({ apiKey: 'short', appName: '' });
  assert.equal(invalid.ok, false);

  const valid = await verifyGupshup({ apiKey: 'gupshup_test_key_123456', appName: 'MySvannApp' });
  assert.equal(valid.ok, true);
});

test('Interakt: Mock mode tracks user / triggers template and validates API key', async () => {
  const trackRes = await trackInteraktUser({
    apiKey: null,
    phoneNumber: '9999999999',
    traits: { name: 'Harshal', plan: 'Enterprise' },
  });
  assert.equal(trackRes.ok, true);
  assert.equal(trackRes.mock, true);

  const msgRes = await sendInteraktNotification({
    apiKey: null,
    phoneNumber: '9999999999',
    templateName: 'welcome_lead',
  });
  assert.equal(msgRes.ok, true);
  assert.equal(msgRes.mock, true);

  const invalid = await verifyInterakt({ apiKey: 'short' });
  assert.equal(invalid.ok, false);

  const valid = await verifyInterakt({ apiKey: 'interakt_secret_key_123456' });
  assert.equal(valid.ok, true);
});

test('WATI: Mock mode sends template message and validates endpoint & token', async () => {
  const mockRes = await sendWatiTemplateMessage({
    apiEndpoint: null,
    accessToken: null,
    whatsappNumber: '919999999999',
    templateName: 'order_update',
  });
  assert.equal(mockRes.ok, true);
  assert.equal(mockRes.mock, true);

  const invalid = await verifyWati({ apiEndpoint: 'invalid-url', accessToken: 'short' });
  assert.equal(invalid.ok, false);

  const valid = await verifyWati({ apiEndpoint: 'https://live-server-1234.wati.io', accessToken: 'wati_token_1234567890abcdef' });
  assert.equal(valid.ok, true);
});
