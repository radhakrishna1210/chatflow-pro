import { env } from '../config/env.js';

// Registry of OAuth 2.0 (authorization-code) providers for integrations.
// Each provider reads its client credentials from environment variables named
// <KEY>_CLIENT_ID / <KEY>_CLIENT_SECRET, so a new provider goes live simply by
// setting those env vars — no code change. `configured` reflects whether the
// credentials are actually present, which lets the UI/API be honest about
// which "Connect" buttons will really work.

const APP_URL = env.APP_URL || `http://localhost:${env.PORT}`;

function creds(key) {
  return {
    clientId: process.env[`${key}_CLIENT_ID`],
    clientSecret: process.env[`${key}_CLIENT_SECRET`],
  };
}

// provider id -> definition
const REGISTRY = {
  google: {
    label: 'Google',
    envKey: 'GOOGLE',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/spreadsheets.readonly',
    extraAuthParams: { access_type: 'offline', prompt: 'consent' },
  },
  shopify: {
    label: 'Shopify',
    envKey: 'SHOPIFY',
    // Shopify auth URL is shop-specific; the shop domain is supplied at connect time.
    authUrl: (params) => `https://${params.shop}/admin/oauth/authorize`,
    tokenUrl: (params) => `https://${params.shop}/admin/oauth/access_token`,
    scope: 'read_products,read_orders,read_customers',
    needs: ['shop'],
  },
  hubspot: {
    label: 'HubSpot',
    envKey: 'HUBSPOT',
    authUrl: 'https://app.hubspot.com/oauth/authorize',
    tokenUrl: 'https://api.hubapi.com/oauth/v1/token',
    scope: 'crm.objects.contacts.read crm.objects.contacts.write',
  },
  slack: {
    label: 'Slack',
    envKey: 'SLACK',
    authUrl: 'https://slack.com/oauth/v2/authorize',
    tokenUrl: 'https://slack.com/api/oauth.v2.access',
    scope: 'chat:write,channels:read',
  },
  mailchimp: {
    label: 'Mailchimp',
    envKey: 'MAILCHIMP',
    authUrl: 'https://login.mailchimp.com/oauth2/authorize',
    tokenUrl: 'https://login.mailchimp.com/oauth2/token',
    scope: '',
  },
  salesforce: {
    label: 'Salesforce',
    envKey: 'SALESFORCE',
    authUrl: 'https://login.salesforce.com/services/oauth2/authorize',
    tokenUrl: 'https://login.salesforce.com/services/oauth2/token',
    scope: 'api refresh_token offline_access',
  },
  'zoho-crm': {
    label: 'Zoho CRM',
    envKey: 'ZOHO_CRM',
    authUrl: 'https://accounts.zoho.com/oauth/v2/auth',
    tokenUrl: 'https://accounts.zoho.com/oauth/v2/token',
    scope: 'ZohoCRM.modules.ALL,ZohoCRM.settings.ALL',
    extraAuthParams: { access_type: 'offline', prompt: 'consent' },
  },
  'zoho-bigin': {
    label: 'Zoho Bigin',
    envKey: 'ZOHO_BIGIN',
    authUrl: 'https://accounts.zoho.com/oauth/v2/auth',
    tokenUrl: 'https://accounts.zoho.com/oauth/v2/token',
    scope: 'ZohoBigin.modules.ALL',
    extraAuthParams: { access_type: 'offline', prompt: 'consent' },
  },
  pipedrive: {
    label: 'Pipedrive',
    envKey: 'PIPEDRIVE',
    authUrl: 'https://oauth.pipedrive.com/oauth/authorize',
    tokenUrl: 'https://oauth.pipedrive.com/oauth/token',
    scope: 'contacts:full,deals:full',
  },
  'dynamics-365': {
    label: 'Microsoft Dynamics 365',
    envKey: 'DYNAMICS365',
    authUrl: (params) => `https://login.microsoftonline.com/${params.tenantId || 'common'}/oauth2/v2.0/authorize`,
    tokenUrl: (params) => `https://login.microsoftonline.com/${params.tenantId || 'common'}/oauth2/v2.0/token`,
    scope: 'https://admin.services.crm.dynamics.com/user_impersonation offline_access',
  },
  'monday-crm': {
    label: 'Monday Sales CRM',
    envKey: 'MONDAY',
    authUrl: 'https://auth.monday.com/oauth2/authorize',
    tokenUrl: 'https://auth.monday.com/oauth2/token',
    scope: 'me:read boards:read boards:write',
  },
  quickbooks: {
    label: 'QuickBooks Online',
    envKey: 'QUICKBOOKS',
    authUrl: 'https://appcenter.intuit.com/connect/oauth2',
    tokenUrl: 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer',
    scope: 'com.intuit.quickbooks.accounting',
  },
  'zoho-books': {
    label: 'Zoho Books',
    envKey: 'ZOHO_BOOKS',
    authUrl: 'https://accounts.zoho.com/oauth/v2/auth',
    tokenUrl: 'https://accounts.zoho.com/oauth/v2/token',
    scope: 'ZohoBooks.fullaccess.ALL',
    extraAuthParams: { access_type: 'offline', prompt: 'consent' },
  },
  'zoho-inventory': {
    label: 'Zoho Inventory',
    envKey: 'ZOHO_INVENTORY',
    authUrl: 'https://accounts.zoho.com/oauth/v2/auth',
    tokenUrl: 'https://accounts.zoho.com/oauth/v2/token',
    scope: 'ZohoInventory.fullaccess.ALL',
    extraAuthParams: { access_type: 'offline', prompt: 'consent' },
  },
  'dynamics-365-bc': {
    label: 'Microsoft Dynamics 365 Business Central',
    envKey: 'DYNAMICS365_BC',
    authUrl: (params) => `https://login.microsoftonline.com/${params.tenantId || 'common'}/oauth2/v2.0/authorize`,
    tokenUrl: (params) => `https://login.microsoftonline.com/${params.tenantId || 'common'}/oauth2/v2.0/token`,
    scope: 'https://api.businesscentral.dynamics.com/Financials.ReadWrite.All offline_access',
  },
  netsuite: {
    label: 'Oracle NetSuite',
    envKey: 'NETSUITE',
    authUrl: 'https://system.netsuite.com/app/login/oauth2/authorize.nl',
    tokenUrl: 'https://system.netsuite.com/app/login/oauth2/token.nl',
    scope: 'rest_webservices',
  },
  paypal: {
    label: 'PayPal',
    envKey: 'PAYPAL',
    authUrl: 'https://www.paypal.com/signin/authorize',
    tokenUrl: 'https://api-m.paypal.com/v1/oauth2/token',
    scope: 'openid profile email https://uri.paypal.com/services/payments/realtimepayment',
  },
  'amazon-seller': {
    label: 'Amazon Seller Central',
    envKey: 'AMAZON_SELLER',
    authUrl: 'https://sellercentral.amazon.com/apps/authorize/consent',
    tokenUrl: 'https://api.amazon.com/auth/o2/token',
    scope: 'sellingpartnerapi::notifications',
  },
  linkedin: {
    label: 'LinkedIn Lead Gen',
    envKey: 'LINKEDIN',
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    scope: 'r_liteprofile r_emailaddress rw_organization_admin',
  },
  typeform: {
    label: 'Typeform',
    envKey: 'TYPEFORM',
    authUrl: 'https://api.typeform.com/oauth/authorize',
    tokenUrl: 'https://api.typeform.com/oauth/token',
    scope: 'forms:read responses:read webhooks:write',
  },
  'zoho-people': {
    label: 'Zoho People',
    envKey: 'ZOHO_PEOPLE',
    authUrl: 'https://accounts.zoho.com/oauth/v2/auth',
    tokenUrl: 'https://accounts.zoho.com/oauth/v2/token',
    scope: 'ZohoPeople.employee.ALL,ZohoPeople.leave.ALL',
    extraAuthParams: { access_type: 'offline', prompt: 'consent' },
  },
  'zoho-recruit': {
    label: 'Zoho Recruit',
    envKey: 'ZOHO_RECRUIT',
    authUrl: 'https://accounts.zoho.com/oauth/v2/auth',
    tokenUrl: 'https://accounts.zoho.com/oauth/v2/token',
    scope: 'ZohoRecruit.candidates.ALL,ZohoRecruit.jobs.ALL',
    extraAuthParams: { access_type: 'offline', prompt: 'consent' },
  },
};

export function getProvider(id) {
  return REGISTRY[id] || null;
}

export function isOAuthProvider(id) {
  return !!REGISTRY[id];
}

export function providerConfigured(id) {
  const def = REGISTRY[id];
  if (!def) return false;
  const c = creds(def.envKey);
  return !!(c.clientId && c.clientSecret);
}

export function redirectUri(id) {
  return `${APP_URL}/api/v1/integrations/oauth/${id}/callback`;
}

// Build the provider authorize URL for a given signed state.
export function buildAuthUrl(id, state, params = {}) {
  const def = REGISTRY[id];
  if (!def) throw Object.assign(new Error('Unknown provider'), { status: 404 });
  const c = creds(def.envKey);
  if (!c.clientId) throw Object.assign(new Error(`${def.label} OAuth is not configured on this server`), { status: 400 });

  const base = typeof def.authUrl === 'function' ? def.authUrl(params) : def.authUrl;
  const url = new URL(base);
  url.searchParams.set('client_id', c.clientId);
  url.searchParams.set('redirect_uri', redirectUri(id));
  url.searchParams.set('response_type', 'code');
  if (def.scope) url.searchParams.set('scope', def.scope);
  url.searchParams.set('state', state);
  for (const [k, v] of Object.entries(def.extraAuthParams || {})) url.searchParams.set(k, v);
  return url.toString();
}

// Exchange the authorization code for tokens.
export async function exchangeCode(id, code, params = {}) {
  const def = REGISTRY[id];
  const c = creds(def.envKey);
  const tokenUrl = typeof def.tokenUrl === 'function' ? def.tokenUrl(params) : def.tokenUrl;

  const body = new URLSearchParams({
    client_id: c.clientId,
    client_secret: c.clientSecret,
    code,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri(id),
  });

  const res = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const msg = data.error_description || data.error || `token exchange failed (${res.status})`;
    throw Object.assign(new Error(msg), { status: 400 });
  }
  return data; // { access_token, refresh_token?, expires_in?, ... }
}

// Trades a stored refresh token for a new access token. Access tokens are
// short-lived (Google's last an hour), so anything that uses a connection
// long after it was made — reading a Google Sheet for a campaign — has to
// refresh first. The provider may or may not return a new refresh token; the
// caller keeps the old one when it does not.
export async function refreshAccessToken(id, refreshToken) {
  const def = REGISTRY[id];
  if (!def || !refreshToken) throw Object.assign(new Error('This connection cannot be refreshed. Connect it again.'), { status: 400 });
  const c = creds(def.envKey);
  const tokenUrl = typeof def.tokenUrl === 'function' ? def.tokenUrl({}) : def.tokenUrl;

  const res = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      client_id: c.clientId,
      client_secret: c.clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const msg = data.error_description || data.error || `token refresh failed (${res.status})`;
    throw Object.assign(new Error(msg), { status: 400 });
  }
  return data; // { access_token, expires_in?, refresh_token? }
}

// Public list for the UI: which providers exist and whether they're configured.
export function listProviders() {
  return Object.entries(REGISTRY).map(([id, def]) => ({
    id, label: def.label, configured: providerConfigured(id), needs: def.needs || [],
  }));
}
