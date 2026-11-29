// Per-integration pricing tier, mirroring the `pricing` field on the
// INTEGRATIONS catalogue in frontend/src/pages/IntegrationsView.jsx. Kept
// here (rather than trusting the client) so the plan gate below can't be
// bypassed by a crafted request — free integrations are usable on every
// plan, paid ones require the workspace's plan to carry the `integrations`
// feature flag (PRO/ENTERPRISE in the seed data).
const INTEGRATION_PRICING = {
  'whatsapp-pay': 'free',
  razorpay: 'free',
  payu: 'free',
  aspire: 'paid',
  xendit: 'paid',
  cashfree: 'free',
  stripe: 'paid',
  pabbly: 'free',
  integromat: 'free',
  zapier: 'free',
  'google-sheets': 'free',
  'shopify-sales': 'free',
  'shopify-marketing': 'free',
  woocommerce: 'free',
  yampi: 'free',
  'facebook-lead': 'paid',
  'zoho-crm': 'paid',
  hubspot: 'paid',
  salesforce: 'paid',
  leadsquared: 'paid',
  freshsales: 'paid',
  pipedrive: 'paid',
  'dynamics-365': 'paid',
  kylas: 'paid',
  'zoho-bigin': 'paid',
  'monday-crm': 'paid',
  'sap-sales-cloud': 'paid',
  'oracle-sales-cloud': 'paid',
  'freshworks-crm': 'paid',
  'sap-s4hana': 'paid',
  'sap-business-one': 'paid',
  netsuite: 'paid',
  'oracle-fusion-erp': 'paid',
  'dynamics-365-bc': 'paid',
  odoo: 'paid',
  erpnext: 'paid',
  tallyprime: 'paid',
  'zoho-inventory': 'paid',
  'marg-erp': 'paid',
  quickbooks: 'paid',
  freshdesk: 'paid',
  paypal: 'paid',
  shiprocket: 'free',
  delhivery: 'free',
  'amazon-seller': 'paid',
  'google-ads': 'paid',
  linkedin: 'paid',
  mailchimp: 'paid',
  brevo: 'paid',
  activecampaign: 'paid',
  klaviyo: 'paid',
  typeform: 'paid',
  'google-forms': 'free',
  darwinbox: 'paid',
  keka: 'paid',
  'zoho-people': 'paid',
  workday: 'paid',
  bamboohr: 'paid',
  greenhouse: 'paid',
  lever: 'paid',
  'zoho-recruit': 'paid',
  'zoho-billing': 'paid',
  'zoho-books': 'paid',
  'judge-me': 'paid',
  calendly: 'paid',
  wafeq: 'paid',
};

// The generic OAuth flow (oauthStart/oauthCallback) is keyed by the backend
// provider id from oauthProviders.js, not the catalogue id above — e.g. the
// catalogue's free `google-sheets` entry drives the `google` provider.
const OAUTH_PROVIDER_PRICING = {
  google: 'free',
  hubspot: 'paid',
  shopify: 'free',
  salesforce: 'paid',
  'zoho-crm': 'paid',
  'zoho-bigin': 'paid',
  pipedrive: 'paid',
  'dynamics-365': 'paid',
  'monday-crm': 'paid',
  quickbooks: 'paid',
  'zoho-books': 'paid',
  'zoho-inventory': 'paid',
  'dynamics-365-bc': 'paid',
  netsuite: 'paid',
  slack: 'paid',
  mailchimp: 'paid',
  paypal: 'paid',
  'amazon-seller': 'paid',
  linkedin: 'paid',
  typeform: 'paid',
  'zoho-people': 'paid',
  'zoho-recruit': 'paid',
};

// Unknown ids default to 'paid' — safer than silently letting an
// unrecognised integration bypass the plan gate.
export function pricingForCatalogId(id) {
  return INTEGRATION_PRICING[id] || 'paid';
}

export function pricingForOAuthProvider(id) {
  return OAUTH_PROVIDER_PRICING[id] || 'paid';
}
