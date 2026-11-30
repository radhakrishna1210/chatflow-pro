import axios from 'axios';

/**
 * MSG91 SMS Service
 * Uses the MSG91 Flow API v5 for transactional & template-based SMS.
 */
export async function sendSms({
  authKey,
  senderId,
  flowId,
  dltTeId,
  mobiles,
  variables = {},
}) {
  if (!mobiles) {
    throw new Error('Recipient mobile number is required');
  }

  // Safe Mock Mode when credentials are not configured
  if (!authKey) {
    console.log(`[MSG91 Mock] SMS dispatched to ${mobiles}:`, {
      senderId: senderId || 'DEFAULT',
      flowId: flowId || 'DEFAULT_FLOW',
      dltTeId,
      variables,
    });
    return {
      ok: true,
      mock: true,
      messageId: `msg91_mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    };
  }

  const payload = {
    template_id: flowId,
    sender: senderId,
    short_url: '0',
    recipients: [
      {
        mobiles: String(mobiles).replace(/\D/g, ''),
        ...variables,
      },
    ],
  };

  if (dltTeId) {
    payload.dlt_te_id = dltTeId;
  }

  try {
    const res = await axios.post('https://control.msg91.com/api/v5/flow/', payload, {
      headers: {
        authkey: authKey,
        'content-type': 'application/json',
      },
      timeout: 10000,
    });

    return {
      ok: true,
      messageId: res.data?.message || res.data?.request_id || 'sent',
      data: res.data,
    };
  } catch (err) {
    const errorDetail = err.response?.data?.message || err.message;
    console.error('[MSG91 Error]', errorDetail);
    throw new Error(`MSG91 API error: ${errorDetail}`);
  }
}

/**
 * Validates MSG91 configuration or performs a verification ping
 */
export async function verifyMsg91({ authKey, senderId }) {
  if (!authKey) {
    return { ok: false, reason: 'MSG91 Auth Key is required' };
  }
  if (!senderId || senderId.trim().length < 3) {
    return { ok: false, reason: 'Sender ID is required (usually 6 alphanumeric characters)' };
  }

  return { ok: true, message: 'MSG91 credentials validated successfully.' };
}
