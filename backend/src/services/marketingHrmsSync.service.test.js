import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUPPORTED_MARKETING_PROVIDERS,
  SUPPORTED_HRMS_PROVIDERS,
  MARKETING_ADAPTERS,
  HRMS_ADAPTERS,
} from './marketingHrmsSync.service.js';

test('Marketing & HRMS - registered providers match checklist requirements', () => {
  const targetMarketing = [
    'google-ads',
    'facebook-lead',
    'linkedin',
    'mailchimp',
    'brevo',
    'activecampaign',
    'klaviyo',
    'typeform',
    'google-forms',
  ];
  for (const m of targetMarketing) {
    assert.ok(SUPPORTED_MARKETING_PROVIDERS.includes(m), `Missing marketing provider: ${m}`);
    assert.ok(MARKETING_ADAPTERS[m], `Missing marketing adapter: ${m}`);
  }

  const targetHrms = [
    'darwinbox',
    'keka',
    'zoho-people',
    'workday',
    'bamboohr',
    'greenhouse',
    'lever',
    'zoho-recruit',
  ];
  for (const h of targetHrms) {
    assert.ok(SUPPORTED_HRMS_PROVIDERS.includes(h), `Missing HRMS provider: ${h}`);
    assert.ok(HRMS_ADAPTERS[h], `Missing HRMS adapter: ${h}`);
  }
});

test('Marketing & HRMS - offline audience and candidate sync returns valid objects', async () => {
  const contact = { id: 'c_1', name: 'Bob Test', email: 'bob@example.com', phoneNumber: '+919988776655' };

  for (const m of SUPPORTED_MARKETING_PROVIDERS) {
    const res = await MARKETING_ADAPTERS[m].syncAudience({}, {}, contact);
    assert.equal(res.success, true);
  }

  for (const h of SUPPORTED_HRMS_PROVIDERS) {
    const res = await HRMS_ADAPTERS[h].syncEmployeeOrCandidate({}, {}, contact);
    assert.equal(res.success, true);
  }
});
