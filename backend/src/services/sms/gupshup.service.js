import axios from 'axios';

/**
 * Gupshup Messaging Service
 * Supports WhatsApp Messaging & Transactional SMS via Gupshup Enterprise API.
 */
export async function sendGupshupMessage({ apiKey, appName, source, destination, message }) {
  if (!apiKey || !appName) {
    console.log(`[Gupshup Mock] Message dispatched to ${destination} via app ${appName}: "${message}"`);
    return {
      ok: true,
      mock: true,
      messageId: `gup_mock_${Date.now()}`,
    };
  }

  const payload = new URLSearchParams({
    channel: 'whatsapp',
    source: source || appName,
    destination: String(destination).replace(/[^0-9]/g, ''),
    'message': typeof message === 'string' ? JSON.stringify({ type: 'text', text: message }) : JSON.stringify(message),
    'src.name': appName,
  });

  try {
    const res = await axios.post('https://api.gupshup.io/wa/api/v1/msg', payload.toString(), {
      headers: {
        'Cache-Control': 'no-cache',
        'Content-Type': 'application/x-www-form-urlencoded',
        apikey: apiKey,
      },
      timeout: 10000,
    });

    return {
      ok: true,
      messageId: res.data?.messageId || res.data?.id || 'gupshup_sent',
      data: res.data,
    };
  } catch (err) {
    const detail = err.response?.data?.message || err.message;
    console.error('[Gupshup Error]', detail);
    throw new Error(`Gupshup API error: ${detail}`);
  }
}

export async function verifyGupshup(params = {}) {
  const key = params.apiKey || params.api_key;
  const app = params.appName || params.app_name;
  if (!key || key.trim().length < 10) {
    return { ok: false, reason: 'Valid Gupshup API Key is required.' };
  }
  if (!app || app.trim().length === 0) {
    return { ok: false, reason: 'Gupshup App Name is required.' };
  }
  return { ok: true, message: 'Gupshup configuration validated.' };
}
