import axios from 'axios';

/**
 * WATI WhatsApp Team Inbox & API Service
 * Integrates WhatsApp broadcasts, contact management, and template messaging via WATI Gateway API.
 */
export async function sendWatiTemplateMessage({ apiEndpoint, accessToken, whatsappNumber, templateName, broadcastTitle = 'Alert', parameters = [] }) {
  if (!apiEndpoint || !accessToken) {
    console.log(`[WATI Mock] Send template "${templateName}" to ${whatsappNumber} via ${apiEndpoint}`);
    return { ok: true, mock: true, id: `wati_mock_${Date.now()}` };
  }

  const endpoint = apiEndpoint.replace(/\/+$/, '');
  const url = `${endpoint}/api/v1/sendTemplateMessage`;

  const payload = {
    template_name: templateName,
    broadcast_name: broadcastTitle,
    parameters,
  };

  try {
    const res = await axios.post(`${url}?whatsappNumber=${whatsappNumber.replace(/[^0-9]/g, '')}`, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
    return { ok: true, data: res.data };
  } catch (err) {
    const detail = err.response?.data?.info || err.response?.data?.message || err.message;
    console.error('[WATI Error]', detail);
    throw new Error(`WATI API error: ${detail}`);
  }
}

export async function verifyWati(params = {}) {
  const ep = params.apiEndpoint || params.api_endpoint;
  const token = params.accessToken || params.access_token;
  if (!ep || !ep.startsWith('http')) {
    return { ok: false, reason: 'Valid WATI API Endpoint URL is required (e.g. https://live-server-XXXXX.wati.io).' };
  }
  if (!token || token.trim().length < 15) {
    return { ok: false, reason: 'Valid WATI Access Token is required.' };
  }
  return { ok: true, message: 'WATI configuration validated.' };
}
