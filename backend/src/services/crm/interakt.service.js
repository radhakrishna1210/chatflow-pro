import axios from 'axios';

/**
 * Interakt WhatsApp CRM Integration Service
 * Manages customer tracking, contact syncing, and notification triggers via Interakt Public API.
 */
export async function trackInteraktUser({ apiKey, countryCode = '+91', phoneNumber, traits = {} }) {
  if (!apiKey) {
    console.log(`[Interakt Mock] Track User ${countryCode}${phoneNumber}:`, traits);
    return { ok: true, mock: true, id: `interakt_mock_${Date.now()}` };
  }

  const payload = {
    countryCode,
    phoneNumber: String(phoneNumber).replace(/[^0-9]/g, ''),
    traits,
  };

  try {
    const res = await axios.post('https://api.interakt.ai/v1/public/track/users/', payload, {
      headers: {
        Authorization: `Basic ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    const detail = err.response?.data?.message || err.message;
    console.error('[Interakt Error]', detail);
    throw new Error(`Interakt API error: ${detail}`);
  }
}

export async function sendInteraktNotification({ apiKey, countryCode = '+91', phoneNumber, templateName, templateValues = [] }) {
  if (!apiKey) {
    console.log(`[Interakt Mock] Send WhatsApp template "${templateName}" to ${countryCode}${phoneNumber}`);
    return { ok: true, mock: true, id: `interakt_msg_${Date.now()}` };
  }

  const payload = {
    countryCode,
    phoneNumber: String(phoneNumber).replace(/[^0-9]/g, ''),
    type: 'Template',
    template: {
      name: templateName,
      languageCode: 'en',
      bodyValues: templateValues,
    },
  };

  try {
    const res = await axios.post('https://api.interakt.ai/v1/public/message/', payload, {
      headers: {
        Authorization: `Basic ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    const detail = err.response?.data?.message || err.message;
    console.error('[Interakt Error]', detail);
    throw new Error(`Interakt API error: ${detail}`);
  }
}

export async function verifyInterakt(params = {}) {
  const key = params.apiKey || params.api_key;
  if (!key || key.trim().length < 10) {
    return { ok: false, reason: 'Valid Interakt Secret API Key is required.' };
  }
  return { ok: true, message: 'Interakt configuration validated.' };
}
