import test from 'node:test';
import assert from 'node:assert/strict';
import { pricingForCatalogId } from '../config/integrationCatalog.js';
import { sendSms, verifyMsg91 } from './sms/msg91.service.js';
import { sendSendGridEmail, verifySendGrid } from './email/sendgrid.provider.js';
import { sendResendEmail, verifyResend } from './email/resend.provider.js';
import { sendSesEmail, verifySes } from './email/ses.provider.js';
import { sendSlackNotification, verifySlack } from './channel/slack.provider.js';
import { sendTeamsNotification, verifyTeams } from './channel/teams.provider.js';

test('Integration Catalog includes all 6 new integrations', () => {
  const newProviders = ['msg91', 'sendgrid', 'amazon-ses', 'resend', 'slack', 'ms-teams'];
  for (const p of newProviders) {
    assert.equal(pricingForCatalogId(p), 'free', `Expected ${p} to be defined in catalog`);
  }
});

test('MSG91: Mock mode sends SMS without throwing and verifies inputs', async () => {
  const badVerify = await verifyMsg91({ authKey: '', senderId: '' });
  assert.equal(badVerify.ok, false);

  const goodVerify = await verifyMsg91({ authKey: 'test_auth', senderId: 'SVANNT' });
  assert.equal(goodVerify.ok, true);

  const mockSend = await sendSms({
    authKey: '',
    senderId: 'SVANNT',
    mobiles: '+919999999999',
    variables: { otp: '1234' },
  });
  assert.equal(mockSend.ok, true);
  assert.equal(mockSend.mock, true);
  assert.ok(mockSend.messageId.startsWith('msg91_mock_'));
});

test('SendGrid: Mock mode and input verification', async () => {
  const badVerify = await verifySendGrid({ apiKey: '', fromEmail: 'invalid' });
  assert.equal(badVerify.ok, false);

  const goodVerify = await verifySendGrid({ apiKey: 'SG.test', fromEmail: 'alerts@svann.in' });
  assert.equal(goodVerify.ok, true);

  const mockSend = await sendSendGridEmail({
    apiKey: '',
    fromEmail: 'alerts@svann.in',
    to: 'user@test.com',
    subject: 'Welcome',
    html: '<p>Welcome</p>',
  });
  assert.equal(mockSend.ok, true);
  assert.equal(mockSend.mock, true);
});

test('Resend: Mock mode and input verification', async () => {
  const badVerify = await verifyResend({ apiKey: '' });
  assert.equal(badVerify.ok, false);

  const goodVerify = await verifyResend({ apiKey: 're_test', fromEmail: 'onboarding@resend.dev' });
  assert.equal(goodVerify.ok, true);

  const mockSend = await sendResendEmail({
    apiKey: '',
    fromEmail: 'onboarding@resend.dev',
    to: 'user@test.com',
    subject: 'Welcome',
    html: '<p>Welcome</p>',
  });
  assert.equal(mockSend.ok, true);
  assert.equal(mockSend.mock, true);
});

test('Amazon SES: Mock mode and input verification', async () => {
  const badVerify = await verifySes({ accessKeyId: '' });
  assert.equal(badVerify.ok, false);

  const mockSend = await sendSesEmail({
    accessKeyId: '',
    secretAccessKey: '',
    fromEmail: 'alerts@svann.in',
    to: 'user@test.com',
    subject: 'SES Alert',
    html: '<p>Hi</p>',
  });
  assert.equal(mockSend.ok, true);
  assert.equal(mockSend.mock, true);
});

test('Slack: Webhook URL verification and mock payload dispatch', async () => {
  const badVerify = await verifySlack({ webhookUrl: 'https://example.com' });
  assert.equal(badVerify.ok, false);

  const goodVerify = await verifySlack({ webhookUrl: 'https://hooks.slack.com/services/T00/B00/XXX' });
  assert.equal(goodVerify.ok, true);

  const mockSend = await sendSlackNotification({
    webhookUrl: '',
    title: 'New Lead Captured',
    body: 'Lead: John Doe (Phone: +919876543210)',
    link: 'https://svann.in/crm/leads/123',
  });
  assert.equal(mockSend.ok, true);
  assert.equal(mockSend.mock, true);
});

test('Microsoft Teams: Webhook URL verification and mock payload dispatch', async () => {
  const badVerify = await verifyTeams({ webhookUrl: 'https://example.com' });
  assert.equal(badVerify.ok, false);

  const goodVerify = await verifyTeams({ webhookUrl: 'https://org.webhook.office.com/webhookb2/...' });
  assert.equal(goodVerify.ok, true);

  const mockSend = await sendTeamsNotification({
    webhookUrl: '',
    title: 'New Lead Captured',
    body: 'Lead: John Doe',
    link: 'https://svann.in/crm/leads/123',
  });
  assert.equal(mockSend.ok, true);
  assert.equal(mockSend.mock, true);
});
