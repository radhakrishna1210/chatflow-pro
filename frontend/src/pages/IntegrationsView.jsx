import { useState, useEffect, useRef } from 'react';
import { I } from '../components/Icons.jsx';
import { Btn } from '../components/Btn.jsx';
import { wFetch } from '../lib/api.js';
import MobileNavButton from '../components/MobileNavButton.jsx';

const card = { background: 'var(--surf)', border: '1px solid var(--bd)', borderRadius: 'var(--rl)', boxShadow: 'var(--card-shadow)' };
// Integration connection state is stored server-side (workspace-scoped,
// credentials encrypted at rest) — never in browser localStorage.


// ─── Integration catalogue ────────────────────────────────────────────────────
const INTEGRATIONS = [
  {
    id: 'whatsapp-pay', name: 'WhatsApp Pay', pricing: 'free', category: 'Payment Provider',
    description: 'Create a frictionless payment experience on WhatsApp to improve conversions',
    features: ['Native WhatsApp payment flow', 'No redirect required', 'Real-time payment confirmation'],
    actions: ['Watch Video', 'Connect'],
    videoQuery: 'WhatsApp Pay setup tutorial',
  },
  {
    id: 'razorpay', name: 'Razorpay', pricing: 'free', category: 'Payment Provider',
    description: 'When customers send WhatsApp carts, send payment links automatically in a checkout botflow',
    features: ['Automatic payment link generation', 'Real-time payment status updates', 'Supports UPI, cards, netbanking'],
    actions: ['Watch Video', 'Connect'],
    videoQuery: 'Razorpay WhatsApp integration tutorial',
  },
  {
    id: 'payu', name: 'PayU', pricing: 'free', category: 'Payment Provider',
    description: 'When customers send WhatsApp carts, send payment links automatically in a auto-checkout workflow',
    features: ['Auto-checkout on cart submission', 'Multi-currency support', 'Instant payment confirmation on WhatsApp'],
    actions: ['Watch Video', 'Connect'],
    videoQuery: 'PayU WhatsApp integration tutorial',
  },
  {
    id: 'aspire', name: 'Aspire', pricing: 'paid', category: 'Payment Provider',
    description: 'Generate and automatically send payment links in WhatsApp carts, enabling a seamless auto-checkout experience',
    features: ['Automated payment link dispatch', 'Cart abandonment recovery', 'Seamless checkout experience'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Aspire payment WhatsApp integration',
  },
  {
    id: 'xendit', name: 'Xendit', pricing: 'paid', category: 'Payment Provider',
    description: 'Generate and automatically send payment links in WhatsApp carts, enabling a seamless auto-checkout experience',
    features: ['Southeast Asia payment methods', 'Auto payment link in WhatsApp cart', 'VA, e-wallet & card support'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Xendit WhatsApp payment integration',
  },
  {
    id: 'cashfree', name: 'Cashfree', pricing: 'free', category: 'Payment Provider',
    description: 'Generate and automatically send payment links in WhatsApp carts, enabling a seamless auto-checkout experience',
    features: ['Instant payment links via WhatsApp', 'Refund management', 'Supports 120+ payment modes'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Cashfree WhatsApp integration tutorial',
  },
  {
    id: 'stripe', name: 'Stripe', pricing: 'paid', category: 'Payment Provider',
    description: 'Create/Update users and send automatic WhatsApp notifications upon Payment status updates on Stripe',
    features: ['Payment success/failure notifications', 'Subscription event alerts', 'Global payment method support'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Stripe WhatsApp notifications integration',
  },
  {
    id: 'pabbly', name: 'Pabbly Connect', pricing: 'free', category: 'Connector Platform',
    description: 'Send WhatsApp notifications on triggers from any software in the world',
    features: ['Connect 1000+ apps to WhatsApp', 'No-code automation builder', 'Unlimited workflows on free plan'],
    actions: ['View Details'],
    videoQuery: 'Pabbly Connect WhatsApp integration tutorial',
  },
  {
    id: 'integromat', name: 'Integromat (Make)', pricing: 'free', category: 'Connector Platform',
    description: 'Send WhatsApp notifications on triggers from any software in the world',
    features: ['Visual automation builder', 'Real-time scenario execution', 'Advanced filters and routers'],
    actions: ['View Details'],
    videoQuery: 'Integromat Make WhatsApp integration tutorial',
  },
  {
    id: 'zapier', name: 'Zapier', pricing: 'free', category: 'Connector Platform',
    description: 'Send WhatsApp notifications on triggers from any software in the world',
    features: ['6000+ app integrations', 'Multi-step zaps', 'Auto-retry on failure'],
    actions: ['View Details'],
    videoQuery: 'Zapier WhatsApp integration tutorial',
  },
  {
    id: 'google-sheets', name: 'Google Sheets', pricing: 'free', category: 'Data Storage',
    description: 'Send automatic WhatsApp notifications whenever a new row is added in a sheet',
    features: ['New row triggers WhatsApp message', 'Personalized messages from column data', 'Bulk outreach from spreadsheet'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Google Sheets WhatsApp integration tutorial',
  },
  {
    id: 'shopify-sales', name: 'Shopify Sales Channel', pricing: 'free', category: 'e-Commerce Platform',
    description: 'Auto-sync Shopify products & collections to WhatsApp',
    features: ['Automatic product catalogue sync', 'Collection-level WhatsApp shop', 'Inventory updates in real-time'],
    actions: ['Watch Video', 'View Details'],
    videoQuery: 'Shopify WhatsApp sales channel integration',
  },
  {
    id: 'shopify-marketing', name: 'Shopify Marketing', pricing: 'free', category: 'e-Commerce Platform',
    description: 'Send automatic WhatsApp notifications to recover abandoned carts, confirm CoD Orders & much more',
    features: ['Abandoned cart recovery', 'Cash on Delivery confirmation', 'Order & shipping notifications'],
    actions: ['Watch Video', 'View Details'],
    videoQuery: 'Shopify WhatsApp marketing automation tutorial',
  },
  {
    id: 'woocommerce', name: 'WooCommerce', pricing: 'free', category: 'e-Commerce Platform',
    description: 'Send automatic WhatsApp notifications to recover abandoned carts, confirm orders & much more',
    features: ['Order confirmation & updates via WhatsApp', 'Abandoned cart messages', 'Refund & cancellation alerts'],
    actions: ['View Details'],
    videoQuery: 'WooCommerce WhatsApp integration tutorial',
  },
  {
    id: 'yampi', name: 'Yampi', pricing: 'free', category: 'e-Commerce Platform',
    description: 'Create/Update users and send automatic WhatsApp notifications upon different events from your Yampi store',
    features: ['Order lifecycle notifications', 'Customer auto-creation in Svann', 'Brazilian e-commerce native support'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Yampi WhatsApp integration tutorial',
  },
  {
    id: 'facebook-lead', name: 'Facebook Lead Form', pricing: 'paid', category: 'Ads Platform',
    description: 'As soon as a lead fills the form, add them in Interakt & send an automatic welcome notification',
    features: ['Instant lead capture to contacts', 'Automated welcome WhatsApp message', 'Lead nurturing sequences'],
    actions: ['Connect'],
    videoQuery: 'Facebook Lead Form WhatsApp integration tutorial',
  },
  {
    id: 'zoho-crm', name: 'Zoho CRM', pricing: 'paid', category: 'CRM Platform',
    description: 'Create/Update users and send automatic WhatsApp notifications upon user/lead creation or updation in Zoho',
    features: ['Bi-directional contact sync', 'Lead creation triggers WhatsApp', 'Deal stage notifications'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Zoho CRM WhatsApp integration tutorial',
  },
  {
    id: 'hubspot', name: 'HubSpot', pricing: 'paid', category: 'CRM Platform',
    description: 'Create/Update users and send automatic WhatsApp notifications upon user/lead creation or updation in HubSpot',
    features: ['Contact sync with HubSpot CRM', 'Deal-stage triggered messages', 'WhatsApp activity logged in HubSpot'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'HubSpot WhatsApp integration tutorial',
  },
  {
    id: 'salesforce', name: 'Salesforce', pricing: 'paid', category: 'CRM Platform',
    description: 'Create/Update users and send automatic WhatsApp notifications upon user/lead creation or updation in Salesforce',
    features: ['Salesforce lead/contact sync', 'Opportunity event notifications', 'WhatsApp conversations in Salesforce'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Salesforce WhatsApp integration tutorial',
  },
  {
    id: 'zoho-bigin', name: 'Zoho Bigin CRM', pricing: 'paid', category: 'CRM Platform',
    description: 'Create/Update users and send automatic WhatsApp notifications upon Contact/Company creation or updation',
    features: ['Pipeline stage WhatsApp alerts', 'Auto-create contacts from WhatsApp', 'Company-level notifications'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Zoho Bigin WhatsApp integration',
  },
  {
    id: 'freshworks-crm', name: 'Freshworks CRM', pricing: 'paid', category: 'CRM Platform',
    description: 'Freshworks CRM is a platform for sales and marketing people to sell faster and market smarter',
    features: ['Sales pipeline WhatsApp alerts', 'Contact activity triggers', 'Deal win/loss notifications'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Freshworks CRM WhatsApp integration',
  },
  {
    id: 'freshdesk', name: 'Freshdesk v2', pricing: 'paid', category: 'Helpdesk Platform',
    description: 'Create/Update users and send automatic WhatsApp notifications upon Ticket creation or updation on Freshdesk',
    features: ['Ticket creation triggers WhatsApp alert', 'Status change notifications to customer', 'Agent assignment messages'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Freshdesk WhatsApp integration tutorial',
  },
  {
    id: 'zoho-billing', name: 'Zoho Billing', pricing: 'paid', category: 'Billing Platform',
    description: 'Create/Update users and send automatic WhatsApp notifications upon Subscription/Invoice creation or updation',
    features: ['Invoice sent via WhatsApp', 'Subscription renewal reminders', 'Payment failure alerts'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Zoho Billing WhatsApp integration',
  },
  {
    id: 'zoho-books', name: 'Zoho Books', pricing: 'paid', category: 'Billing Platform',
    description: 'Accounting software for businesses — send invoices, payment reminders & receipts via WhatsApp',
    features: ['Invoice delivery via WhatsApp', 'Payment receipt notifications', 'Overdue payment reminders'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Zoho Books WhatsApp integration',
  },
  {
    id: 'judge-me', name: 'Judge.me', pricing: 'paid', category: 'Product Review Platform',
    description: 'Create/Update a Review on Judge.me when a customer completes a Feedback workflow on Interakt',
    features: ['WhatsApp feedback → Judge.me review', 'Automated review request campaigns', 'Photo review collection'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Judge.me review WhatsApp integration',
  },
  {
    id: 'calendly', name: 'Calendly', pricing: 'paid', category: 'Scheduling Platform',
    description: 'Calendly is an online meeting scheduling platform — send booking confirmations & reminders via WhatsApp',
    features: ['Meeting booked → WhatsApp confirmation', 'Reminder messages before meeting', 'Rescheduling & cancellation alerts'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Calendly WhatsApp integration tutorial',
  },
  {
    id: 'wafeq', name: 'Wafeq', pricing: 'paid', category: 'Accounting Software',
    description: 'Send invoices to customers via WhatsApp directly from Wafeq accounting software',
    features: ['One-click invoice via WhatsApp', 'Arabic & English invoice support', 'VAT-compliant invoicing'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Wafeq WhatsApp accounting integration',
  },
  {
    id: 'msg91', name: 'MSG91 (SMS)', pricing: 'free', category: 'SMS Provider',
    description: 'Send transactional SMS, OTPs, and fallback messages when WhatsApp 24-hr session window is expired',
    features: ['Instant fallback SMS on WhatsApp timeout', 'DLT-compliant template dispatch', 'Global and Indian mobile delivery'],
    actions: ['Connect'],
    videoQuery: 'MSG91 SMS integration tutorial',
  },
  {
    id: 'sendgrid', name: 'SendGrid', pricing: 'free', category: 'Email Provider',
    description: 'Cloud-based transactional email delivery for team invites, password resets, and customer notifications',
    features: ['High inbox deliverability', 'Transactional OTP & invoice emails', 'Webhook bounce & open tracking'],
    actions: ['Connect'],
    videoQuery: 'SendGrid email integration tutorial',
  },
  {
    id: 'amazon-ses', name: 'Amazon SES', pricing: 'free', category: 'Email Provider',
    description: 'Cost-effective, enterprise-scale transactional and marketing email delivery powered by AWS',
    features: ['High-volume sending at low cost', 'IAM-secured credentials', 'Multi-region AWS support'],
    actions: ['Connect'],
    videoQuery: 'Amazon SES email setup tutorial',
  },
  {
    id: 'resend', name: 'Resend', pricing: 'free', category: 'Email Provider',
    description: 'Modern developer-first email platform for clean transactional notifications and customer alerts',
    features: ['Instant email delivery', 'Modern REST API integration', 'High-converting HTML email formatting'],
    actions: ['Connect'],
    videoQuery: 'Resend email integration tutorial',
  },
  {
    id: 'slack', name: 'Slack', pricing: 'free', category: 'Team Collaboration',
    description: 'Post real-time notifications to team channels on new WhatsApp leads, form orders, and low wallet balances',
    features: ['Instant channel notifications', 'Rich Block Kit formatted cards', 'Direct link to chat & customer record'],
    actions: ['Connect'],
    videoQuery: 'Slack incoming webhook integration tutorial',
  },
  {
    id: 'ms-teams', name: 'Microsoft Teams', pricing: 'free', category: 'Team Collaboration',
    description: 'Send rich Adaptive Card alerts into Microsoft Teams channels for sales updates and agent takeover requests',
    features: ['Teams Incoming Webhook integration', 'Adaptive Cards with action buttons', 'Real-time sales & support alerts'],
    actions: ['Connect'],
    videoQuery: 'Microsoft Teams incoming webhook tutorial',
  },
  {
    id: 'google-chat', name: 'Google Chat', pricing: 'free', category: 'Team Collaboration',
    description: 'Post rich card notifications to Google Chat Spaces on new leads, order updates, and chat takeover requests',
    features: ['Google Chat Webhook integration', 'Card v2 format with clickable action buttons', 'Real-time sales & support alerts'],
    actions: ['Connect'],
    videoQuery: 'Google Chat incoming webhook tutorial',
  },
  {
    id: 'telegram', name: 'Telegram', pricing: 'free', category: 'Team Collaboration',
    description: 'Deliver real-time team alerts and customer lead notifications directly to your Telegram groups or channels',
    features: ['Telegram Bot API integration', 'Group and channel alert dispatch', 'Instant mobile notifications'],
    actions: ['Connect'],
    videoQuery: 'Telegram bot notifications tutorial',
  },
  {
    id: 'discord', name: 'Discord', pricing: 'free', category: 'Team Collaboration',
    description: 'Post rich embed notifications to Discord server channels for new orders, customer chats, and system alerts',
    features: ['Discord Webhook integration', 'Rich embed cards with direct links', 'Instant team notifications'],
    actions: ['Connect'],
    videoQuery: 'Discord incoming webhook tutorial',
  },
  {
    id: 'mattermost', name: 'Mattermost', pricing: 'free', category: 'Team Collaboration',
    description: 'Send self-hosted, enterprise-secure channel notifications to your Mattermost team workspace',
    features: ['Mattermost Incoming Webhook integration', 'Formatted Markdown channel alerts', 'Self-hosted & cloud support'],
    actions: ['Connect'],
    videoQuery: 'Mattermost webhook integration tutorial',
  },
  {
    id: 'gupshup', name: 'Gupshup', pricing: 'free', category: 'SMS & WhatsApp',
    description: 'Enterprise WhatsApp Messaging API and high-volume transactional SMS gateway for customer communication',
    features: ['Enterprise WhatsApp API', 'High-volume transactional SMS & OTPs', 'DLT and international template delivery'],
    actions: ['Connect'],
    videoQuery: 'Gupshup WhatsApp API integration tutorial',
  },
  {
    id: 'interakt', name: 'Interakt', pricing: 'free', category: 'WhatsApp CRM',
    description: 'Sync leads, contacts, and trigger automated WhatsApp notification campaigns via Interakt WhatsApp CRM',
    features: ['Contact and lead event tracking', 'Automated WhatsApp template dispatch', 'Full customer journey syncing'],
    actions: ['Connect'],
    videoQuery: 'Interakt WhatsApp CRM API tutorial',
  },
  {
    id: 'wati', name: 'WATI', pricing: 'free', category: 'WhatsApp CRM',
    description: 'Broadcast WhatsApp template messages and sync team inbox customer conversations using WATI Gateway API',
    features: ['WATI Gateway API integration', 'Template broadcast dispatch', 'Team inbox contact synchronization'],
    actions: ['Connect'],
    videoQuery: 'WATI WhatsApp API integration tutorial',
  },
];

// ─── Connect configuration per integration ───────────────────────────────────
const CONNECT_CONFIG = {
  'whatsapp-pay':     { type: 'info',    message: 'WhatsApp Pay is configured directly in your Meta Business Manager. Once enabled, it works natively inside WhatsApp without additional API keys.', linkLabel: 'Open Meta Business Manager', linkUrl: 'https://business.facebook.com' },
  'razorpay':         { type: 'apikey',  fields: [{ key: 'key_id', label: 'Key ID', placeholder: 'rzp_live_xxxxxxxxxxxx' }, { key: 'key_secret', label: 'Key Secret', placeholder: 'Enter your key secret', password: true }] },
  'payu':             { type: 'apikey',  fields: [{ key: 'merchant_key', label: 'Merchant Key', placeholder: 'Your PayU merchant key' }, { key: 'merchant_salt', label: 'Merchant Salt', placeholder: 'Enter your merchant salt', password: true }] },
  'aspire':           { type: 'apikey',  fields: [{ key: 'api_key', label: 'API Key', placeholder: 'Your Aspire API key' }, { key: 'account_id', label: 'Account ID', placeholder: 'asp_xxxxxxxx' }] },
  'xendit':           { type: 'apikey',  fields: [{ key: 'secret_key', label: 'Secret Key', placeholder: 'xnd_production_xxxxxxxxxxxx' }] },
  'cashfree':         { type: 'apikey',  fields: [{ key: 'app_id', label: 'App ID', placeholder: 'Your Cashfree App ID' }, { key: 'secret_key', label: 'Secret Key', placeholder: 'Enter your secret key', password: true }] },
  'stripe':           { type: 'apikey',  fields: [{ key: 'secret_key', label: 'Secret Key', placeholder: 'sk_live_xxxxxxxxxxxx' }, { key: 'webhook_secret', label: 'Webhook Secret', placeholder: 'whsec_xxxxxxxxxxxx' }] },
  'pabbly':           { type: 'webhook', hint: 'In your Pabbly Connect workflow, add an "API by Pabbly" action that POSTs to this URL.' },
  'integromat':       { type: 'webhook', hint: 'In your Make (Integromat) scenario, add an HTTP "Make a request" module that POSTs to this URL.' },
  'zapier':           { type: 'webhook', hint: 'In your Zap, add a "Webhooks by Zapier" POST action that sends to this URL.' },
  'google-sheets':    { type: 'oauth',   provider: 'Google' },
  'shopify-sales':    { type: 'apikey',  fields: [{ key: 'shop_url', label: 'Shop URL', placeholder: 'yourstore.myshopify.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Your Shopify Admin API key' }, { key: 'api_secret', label: 'API Secret Key', placeholder: 'Enter your API secret key', password: true }] },
  'shopify-marketing':{ type: 'apikey',  fields: [{ key: 'shop_url', label: 'Shop URL', placeholder: 'yourstore.myshopify.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Your Shopify Admin API key' }, { key: 'api_secret', label: 'API Secret Key', placeholder: 'Enter your API secret key', password: true }] },
  'woocommerce':      { type: 'apikey',  fields: [{ key: 'site_url', label: 'Site URL', placeholder: 'https://yourstore.com' }, { key: 'consumer_key', label: 'Consumer Key', placeholder: 'ck_xxxxxxxxxxxx' }, { key: 'consumer_secret', label: 'Consumer Secret', placeholder: 'cs_xxxxxxxxxxxx', password: true }] },
  'yampi':            { type: 'apikey',  fields: [{ key: 'api_key', label: 'API Key', placeholder: 'Your Yampi API key' }, { key: 'store_alias', label: 'Store Alias', placeholder: 'yourstore' }] },
  'facebook-lead':    { type: 'oauth',   provider: 'Facebook' },
  'zoho-crm':         { type: 'oauth',   provider: 'Zoho' },
  'hubspot':          { type: 'oauth',   provider: 'HubSpot' },
  'salesforce':       { type: 'oauth',   provider: 'Salesforce' },
  'zoho-bigin':       { type: 'oauth',   provider: 'Zoho Bigin' },
  'freshworks-crm':   { type: 'apikey',  fields: [{ key: 'domain', label: 'Domain', placeholder: 'yourcompany.freshworks.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Your Freshworks API key' }] },
  'freshdesk':        { type: 'apikey',  fields: [{ key: 'domain', label: 'Domain', placeholder: 'yourcompany.freshdesk.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Your Freshdesk API key' }] },
  'zoho-billing':     { type: 'oauth',   provider: 'Zoho Billing' },
  'zoho-books':       { type: 'oauth',   provider: 'Zoho Books' },
  'judge-me':         { type: 'apikey',  fields: [{ key: 'private_token', label: 'Private Token', placeholder: 'Your Judge.me private token' }, { key: 'shop_domain', label: 'Shop Domain', placeholder: 'yourstore.myshopify.com' }] },
  'calendly':         { type: 'oauth',   provider: 'Calendly' },
  'wafeq':            { type: 'apikey',  fields: [{ key: 'api_key', label: 'API Key', placeholder: 'Your Wafeq API key' }, { key: 'organisation_id', label: 'Organisation ID', placeholder: 'wfq_org_xxxxxx' }] },
  'msg91': {
    type: 'apikey',
    fields: [
      { key: 'auth_key', label: 'Auth Key', placeholder: 'Enter your MSG91 Auth Key', password: true },
      { key: 'sender_id', label: 'Sender ID (Header)', placeholder: 'e.g. SVANNT (6 alphanumeric chars)' },
      { key: 'flow_id', label: 'Flow ID (Template)', placeholder: 'e.g. 64b8a1c90...' },
      { key: 'dlt_te_id', label: 'DLT Template ID (India)', placeholder: '1107xxxxxxxxxxxx (Optional)' },
    ],
  },
  'sendgrid': {
    type: 'apikey',
    fields: [
      { key: 'api_key', label: 'SendGrid API Key', placeholder: 'SG.xxxxxxxxxxxxxxxxxxxx', password: true },
      { key: 'from_email', label: 'Verified Sender Email', placeholder: 'notifications@yourdomain.com' },
      { key: 'from_name', label: 'Sender Name', placeholder: 'Svann Alerts' },
    ],
  },
  'amazon-ses': {
    type: 'apikey',
    fields: [
      { key: 'access_key_id', label: 'AWS Access Key ID', placeholder: 'AKIAxxxxxxxxxxxxxxxx' },
      { key: 'secret_access_key', label: 'AWS Secret Access Key', placeholder: 'Enter your secret access key', password: true },
      { key: 'region', label: 'AWS Region', placeholder: 'e.g. ap-south-1, us-east-1' },
      { key: 'from_email', label: 'Verified From Email / Domain', placeholder: 'alerts@yourdomain.com' },
    ],
  },
  'resend': {
    type: 'apikey',
    fields: [
      { key: 'api_key', label: 'Resend API Key', placeholder: 're_xxxxxxxxxxxxxxxxxxxx', password: true },
      { key: 'from_email', label: 'From Email Address', placeholder: 'alerts@yourdomain.com' },
    ],
  },
  'slack': {
    type: 'apikey',
    fields: [
      { key: 'webhook_url', label: 'Slack Incoming Webhook URL', placeholder: 'https://hooks.slack.com/services/T00/B00/XXXX', password: true },
      { key: 'channel_name', label: 'Channel Name', placeholder: '#whatsapp-leads (for reference)' },
    ],
  },
  'ms-teams': {
    type: 'apikey',
    fields: [
      { key: 'webhook_url', label: 'Teams Incoming Webhook URL', placeholder: 'https://xxx.webhook.office.com/webhookb2/...', password: true },
      { key: 'channel_name', label: 'Teams Channel', placeholder: 'General (for reference)' },
    ],
  },
  'google-chat': {
    type: 'apikey',
    fields: [
      { key: 'webhook_url', label: 'Google Chat Webhook URL', placeholder: 'https://chat.googleapis.com/v1/spaces/.../messages?key=...&token=...', password: true },
      { key: 'space_name', label: 'Space Name', placeholder: 'Alerts Space (for reference)' },
    ],
  },
  'telegram': {
    type: 'apikey',
    fields: [
      { key: 'bot_token', label: 'Telegram Bot Token', placeholder: '1234567890:ABCdefGHIjklMNOpqrSTUvwxYZ', password: true },
      { key: 'chat_id', label: 'Chat ID / Channel ID', placeholder: 'e.g. -100123456789 or @channelname' },
    ],
  },
  'discord': {
    type: 'apikey',
    fields: [
      { key: 'webhook_url', label: 'Discord Webhook URL', placeholder: 'https://discord.com/api/webhooks/...', password: true },
      { key: 'channel_name', label: 'Channel Name', placeholder: '#alerts (for reference)' },
    ],
  },
  'mattermost': {
    type: 'apikey',
    fields: [
      { key: 'webhook_url', label: 'Mattermost Incoming Webhook URL', placeholder: 'https://mattermost.yourdomain.com/hooks/...', password: true },
      { key: 'channel_name', label: 'Channel Name', placeholder: 'town-square (Optional)' },
    ],
  },
  'gupshup': {
    type: 'apikey',
    fields: [
      { key: 'api_key', label: 'Gupshup API Key', placeholder: 'Enter your Gupshup API Key', password: true },
      { key: 'app_name', label: 'Gupshup App Name', placeholder: 'e.g. MyWhatsAppApp' },
      { key: 'source', label: 'Sender Phone Number', placeholder: 'e.g. 919876543210 (with country code)' },
    ],
  },
  'interakt': {
    type: 'apikey',
    fields: [
      { key: 'api_key', label: 'Interakt Secret API Key', placeholder: 'Enter your Interakt Secret API Key', password: true },
    ],
  },
  'wati': {
    type: 'apikey',
    fields: [
      { key: 'api_endpoint', label: 'WATI API Endpoint URL', placeholder: 'https://live-server-XXXXX.wati.io' },
      { key: 'access_token', label: 'WATI Access Token (Bearer)', placeholder: 'Enter your WATI Access Token', password: true },
    ],
  },
};

const CATEGORIES = ['All', ...Array.from(new Set(INTEGRATIONS.map(i => i.category)))];

// Maps this catalog's integration ids to the backend OAuth provider registry
// (src/lib/oauthProviders.js). Only ids listed here run the real OAuth flow;
// providers not yet wired record their connection intent instead.
const OAUTH_PROVIDER_MAP = {
  'google-sheets': 'google',
  'hubspot': 'hubspot',
  'shopify-sales': 'shopify',
  'shopify-marketing': 'shopify',
};

// The backend stores real OAuth connections keyed by its own provider id
// (e.g. 'google'), not this catalogue's id (e.g. 'google-sheets') — the
// two only coincide by chance for hubspot. Route every connected-state
// lookup and disconnect call through this so they hit the row that
// actually exists (also means shopify-sales/shopify-marketing correctly
// show as connected together, since one Shopify OAuth grant covers both).
function connectionKey(intg) {
  // Only OAuth connections live under the backend provider id. Shopify's two
  // catalogue entries are API-key connections saved under their own ids, so
  // mapping them to 'shopify' made a successful save look disconnected and
  // sent Disconnect to a row that does not exist.
  if (CONNECT_CONFIG[intg.id]?.type !== 'oauth') return intg.id;
  return OAUTH_PROVIDER_MAP[intg.id] || intg.id;
}

// A PENDING row is a recorded request for a provider whose OAuth is not wired
// yet — it holds no token, so it must not render as "Connected".
const isLive = (row) => !!row && (row.status || 'CONNECTED') === 'CONNECTED';

const CATEGORY_ICONS = {
  'Payment Provider':        'credit',
  'Connector Platform':      'zap',
  'Data Storage':            'db',
  'e-Commerce Platform':     'globe',
  'Ads Platform':            'chart',
  'CRM Platform':            'users',
  'Helpdesk Platform':       'msg',
  'Billing Platform':        'note',
  'Product Review Platform': 'spark',
  'Scheduling Platform':     'bell',
  'Accounting Software':     'file',
};

const LOGO_COLORS = ['#2af5d6', '#0eb39e', '#c6f36b', '#F59E0B', '#F472B6', '#c6f36b', '#60A5FA', '#FB923C'];

// ─── Helpers ─────────────────────────────────────────────────────────────────
function webhookUrl() {
  // Connector platforms push into the public REST API with an API key. This
  // used to show /api/v1/webhook/integration/<ws>/<id>, a route that does not
  // exist, so every Zap/scenario pointed at it got a 404.
  return `${window.location.origin}/api/v1/public/contacts`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function LogoBadge({ name, size = 42 }) {
  const initials = name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const col = LOGO_COLORS[name.charCodeAt(0) % LOGO_COLORS.length];
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.24, background: `${col}18`, border: `1.5px solid ${col}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.3, fontWeight: 700, color: col, flexShrink: 0 }}>
      {initials}
    </div>
  );
}

function FieldInput({ field, value, onChange }) {
  const [show, setShow] = useState(false);
  const type = field.password && !show ? 'password' : 'text';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--t2)' }}>{field.label}</label>
      <div style={{ position: 'relative' }}>
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder}
          style={{ width: '100%', padding: field.password ? '9px 36px 9px 12px' : '9px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', color: 'var(--t1)', fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
          onFocus={e => e.target.style.borderColor = 'rgba(var(--accent-rgb),0.5)'}
          onBlur={e => e.target.style.borderColor = 'var(--bd)'}
        />
        {field.password && (
          <button onClick={() => setShow(s => !s)} type="button"
            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--t3)' }}>
            <I n={show ? 'eyeoff' : 'eye'} s={14} c="var(--t3)" />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Connect Modal ────────────────────────────────────────────────────────────
function ConnectModal({ intg, onClose, onSave }) {
  const cfg = CONNECT_CONFIG[intg.id] || { type: 'info', message: 'Contact support to enable this integration.' };
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testFeedback, setTestFeedback] = useState(null);
  const [copied, setCopied] = useState(false);

  const setField = (key, val) => {
    setValues(v => ({ ...v, [key]: val }));
    if (testFeedback) setTestFeedback(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestFeedback(null);
    try {
      const res = await wFetch(`/integrations/${encodeURIComponent(intg.id)}/test`, {
        method: 'POST',
        body: JSON.stringify({ credentials: values }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.reason || data.error || 'Connection check failed');
      setTestFeedback({ ok: true, message: data.message || 'Connection verified successfully!' });
    } catch (err) {
      setTestFeedback({ ok: false, message: err.message });
    } finally {
      setTesting(false);
    }
  };

  const wUrl = webhookUrl();

  const canSave = () => {
    if (cfg.type === 'apikey') return cfg.fields.every(f => values[f.key]?.trim());
    if (cfg.type === 'oauth')  return true;
    if (cfg.type === 'webhook') return true;
    return true;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // OAuth providers: start the real authorization-code flow. OAUTH_PROVIDER_MAP
      // maps this catalog's integration ids to the backend's OAuth provider ids;
      // supported ones redirect to the provider's consent screen.
      if (cfg.type === 'oauth') {
        const backendProvider = OAUTH_PROVIDER_MAP[intg.id];
        if (backendProvider) {
          const body = {};
          if (backendProvider === 'shopify') {
            const shop = window.prompt('Enter your shop domain (e.g. mystore.myshopify.com):', '');
            if (!shop) { setSaving(false); return; }
            body.shop = shop.trim();
          }
          const res = await onSave.startOAuth(backendProvider, body);
          // startOAuth handles redirect or surfaces an error; nothing else to do.
          if (res === 'redirecting') return;
          setSaving(false);
          return;
        }
        // No live OAuth wired for this provider yet — record the intent honestly.
        await onSave(intg.id, { type: 'oauth', config: { oauth: true, pending: true } });
        setSaving(false);
        return;
      }

      // Persist API-key / webhook connections to the backend. API-key
      // credentials are sent once and stored encrypted server-side.
      const payload = cfg.type === 'webhook'
        ? { type: 'webhook', config: { webhook_url: wUrl } }
        : { type: 'apikey', credentials: values };
      await onSave(intg.id, payload);
    } finally {
      setSaving(false);
    }
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(wUrl).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2200); }).catch(() => {});
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(2,4,9,0.78)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ ...card, width: '100%', maxWidth: 480, maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--bd)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <LogoBadge name={intg.name} size={36} />
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 15, color: 'var(--t1)' }}>Connect {intg.name}</p>
            <p style={{ fontSize: 11.5, color: 'var(--t2)', marginTop: 2 }}>{intg.category}</p>
          </div>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <I n="x" s={12} c="var(--t2)" />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 20, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>

          {testFeedback && (
            <div style={{ padding: '10px 14px', borderRadius: 8, background: testFeedback.ok ? 'rgba(var(--accent-rgb),0.08)' : 'rgba(239,68,68,0.1)', border: `1px solid ${testFeedback.ok ? 'var(--gbd)' : 'rgba(239,68,68,0.3)'}`, color: testFeedback.ok ? 'var(--green)' : '#f87171', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 8 }}>
              <I n={testFeedback.ok ? 'checkc' : 'alertc'} s={15} c={testFeedback.ok ? 'var(--green)' : '#f87171'} />
              <span>{testFeedback.message}</span>
            </div>
          )}

          {cfg.type === 'apikey' && (
            <>
              <p style={{ fontSize: 12.5, color: 'var(--t2)', lineHeight: 1.6 }}>
                Enter your {intg.name} API credentials. These are stored securely and used to authenticate API calls on your behalf.
              </p>
              {cfg.fields.map(f => (
                <FieldInput key={f.key} field={f} value={values[f.key] || ''} onChange={v => setField(f.key, v)} />
              ))}
            </>
          )}

          {cfg.type === 'oauth' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', textAlign: 'center', padding: '10px 0' }}>
              <LogoBadge name={intg.name} size={56} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--t1)', marginBottom: 6 }}>Authorize {cfg.provider}</p>
                <p style={{ fontSize: 12.5, color: 'var(--t2)', lineHeight: 1.65 }}>
                  You'll be redirected to {cfg.provider} to grant Svann access to your account. No passwords are stored — only an OAuth token.
                </p>
              </div>
              <div style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: 'rgba(var(--accent-rgb),0.06)', border: '1px solid var(--gbd)', display: 'flex', gap: 10, textAlign: 'left', alignItems: 'flex-start' }}>
                <I n="shield" s={16} c="var(--green)" />
                <p style={{ fontSize: 12, color: 'var(--t2)', lineHeight: 1.6 }}>
                  We only request the minimum permissions needed. You can revoke access from your {cfg.provider} account settings at any time.
                </p>
              </div>
            </div>
          )}

          {cfg.type === 'webhook' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(var(--accent-rgb),0.06)', border: '1px solid var(--gbd)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <I n="alertc" s={16} c="var(--green)" />
                <p style={{ fontSize: 12.5, color: 'var(--t2)', lineHeight: 1.65 }}>{cfg.hint}</p>
              </div>
              <div>
                <p style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--t2)', marginBottom: 8 }}>Endpoint URL</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <code style={{ flex: 1, padding: '9px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', color: 'var(--t1)', fontSize: 11.5, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {wUrl}
                  </code>
                  <button onClick={copyUrl}
                    style={{ padding: '9px 14px', borderRadius: 8, background: copied ? 'rgba(var(--accent-rgb),0.15)' : 'rgba(255,255,255,0.05)', border: `1px solid ${copied ? 'var(--gbd)' : 'var(--bd)'}`, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: copied ? 'var(--green)' : 'var(--t2)', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', transition: 'all .2s' }}>
                    <I n={copied ? 'check' : 'copy'} s={13} c={copied ? 'var(--green)' : 'var(--t2)'} />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
              <p style={{ fontSize: 12, color: 'var(--t2)', lineHeight: 1.6 }}>
                Send a <strong style={{ color: 'var(--t1)' }}>POST</strong> with JSON <code style={{ fontFamily: 'monospace' }}>{'{ "name": "…", "phoneNumber": "+91…" }'}</code> and
                an <code style={{ fontFamily: 'monospace' }}>x-api-key</code> header holding a key with the <code style={{ fontFamily: 'monospace' }}>contacts:write</code> scope
                (create one under Connect → API Keys). Each call adds a contact to this workspace.
              </p>
              <p style={{ fontSize: 12, color: 'var(--t3)', lineHeight: 1.6 }}>
                After setting up the request in {intg.name}, click <strong style={{ color: 'var(--t2)' }}>Activate</strong> below to mark this integration as active.
              </p>
            </div>
          )}

          {cfg.type === 'info' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ padding: '14px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--bd)' }}>
                <p style={{ fontSize: 13, color: 'var(--t2)', lineHeight: 1.65 }}>{cfg.message}</p>
              </div>
              {cfg.linkUrl && (
                <a href={cfg.linkUrl} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', color: 'var(--t1)', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
                  <I n="globe" s={14} c="var(--t2)" />
                  {cfg.linkLabel}
                  <I n="arrow" s={13} c="var(--t3)" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--bd)', display: 'flex', gap: 10, justifyContent: 'flex-end', alignItems: 'center' }}>
          {cfg.type === 'apikey' && (
            <button
              onClick={handleTest}
              type="button"
              disabled={testing || saving}
              style={{ marginRight: 'auto', padding: '8px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid var(--bd)', color: 'var(--t1)', fontSize: 12.5, fontWeight: 600, cursor: testing ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              {testing ? 'Testing…' : 'Test Connection'}
            </button>
          )}
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', color: 'var(--t2)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Cancel
          </button>
          {cfg.type !== 'info' && (
            <button
              onClick={handleSave}
              disabled={!canSave() || saving}
              style={{ padding: '8px 20px', borderRadius: 8, background: canSave() && !saving ? 'var(--green)' : 'rgba(var(--accent-rgb),0.3)', border: '1px solid var(--gbd)', color: '#05080f', fontSize: 13, fontWeight: 700, cursor: canSave() && !saving ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: 7, transition: 'opacity .15s', boxShadow: canSave() && !saving ? 'var(--glow)' : 'none' }}>
              {saving ? (
                <><span style={{ width: 14, height: 14, border: '2px solid rgba(6,10,16,0.3)', borderTopColor: '#05080f', borderRadius: '50%', display: 'inline-block', animation: 'spin .6s linear infinite' }} />Connecting…</>
              ) : (
                <><I n={cfg.type === 'oauth' ? 'arrow' : 'checkc'} s={14} c="#05080f" />{cfg.type === 'oauth' ? `Authorize with ${cfg.provider}` : cfg.type === 'webhook' ? 'Activate' : 'Save & Connect'}</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Upgrade Modal (paid integration, plan doesn't include it) ────────────────
function UpgradeModal({ intg, onClose }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(2,4,9,0.78)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ ...card, width: '100%', maxWidth: 420, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--bd)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <LogoBadge name={intg.name} size={36} />
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 15, color: 'var(--t1)' }}>Upgrade to connect {intg.name}</p>
            <p style={{ fontSize: 11.5, color: 'var(--t2)', marginTop: 2 }}>{intg.category}</p>
          </div>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <I n="x" s={12} c="var(--t2)" />
          </button>
        </div>
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <I n="sparkl" s={16} c="#fbbf24" />
            <p style={{ fontSize: 12.5, color: 'var(--t2)', lineHeight: 1.65 }}>
              {intg.name} is a paid integration and isn't included in your current plan. Upgrade to Pro to unlock it and every other paid integration.
            </p>
          </div>
        </div>
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--bd)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', color: 'var(--t2)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Not now
          </button>
          <button onClick={() => window.dispatchEvent(new CustomEvent('app:nav', { detail: 'payments' }))}
            style={{ padding: '8px 20px', borderRadius: 8, background: 'var(--grad-cta)', border: '1px solid var(--gbd)', color: 'var(--ink)', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, boxShadow: 'var(--glow)' }}>
            <I n="sparkl" s={13} c="#05080f" />
            View Plans
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Info / Detail Modal ──────────────────────────────────────────────────────
function InfoModal({ intg, isConnected, locked, onClose, onConnectClick, onUpgradeClick }) {
  const catIcon = CATEGORY_ICONS[intg.category] || 'plug';
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(2,4,9,0.78)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ ...card, width: '100%', maxWidth: 500, maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--bd)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <LogoBadge name={intg.name} size={40} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 15, color: 'var(--t1)' }}>{intg.name}</p>
              <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: intg.pricing === 'free' ? 'var(--gbg)' : 'rgba(245,158,11,0.1)', border: `1px solid ${intg.pricing === 'free' ? 'var(--gbd)' : 'rgba(245,158,11,0.3)'}`, color: intg.pricing === 'free' ? 'var(--green)' : '#fbbf24' }}>
                {intg.pricing}
              </span>
              {isConnected && (
                <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: 'var(--gbg)', border: '1px solid var(--gbd)', color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <I n="checkc" s={10} c="var(--green)" /> Connected
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
              <I n={catIcon} s={11} c="var(--t3)" />
              <span style={{ fontSize: 11, color: 'var(--t3)' }}>{intg.category}</span>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <I n="x" s={12} c="var(--t2)" />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 20, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <p style={{ fontSize: 13, color: 'var(--t2)', lineHeight: 1.65 }}>{intg.description}</p>

          <div>
            <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>Key Capabilities</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {intg.features.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ width: 20, height: 20, borderRadius: 6, background: 'var(--gbg)', border: '1px solid var(--gbd)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                    <I n="check" s={10} c="var(--green)" />
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--t1)', lineHeight: 1.5 }}>{f}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--bd)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <I n="alertc" s={15} c="var(--t3)" />
            <p style={{ fontSize: 12, color: 'var(--t3)', lineHeight: 1.6 }}>
              {intg.pricing === 'paid'
                ? locked
                  ? 'This integration requires a paid plan. Upgrade to Pro to connect it.'
                  : 'This integration is included in your current plan.'
                : 'This integration is available on all plans including free.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--bd)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', color: 'var(--t2)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Close
          </button>
          {!isConnected && locked && (
            <button onClick={onUpgradeClick}
              style={{ padding: '8px 20px', borderRadius: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', color: '#fbbf24', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}>
              <I n="sparkl" s={13} c="#fbbf24" />
              Upgrade to Connect
            </button>
          )}
          {!isConnected && !locked && (
            <button onClick={onConnectClick}
              style={{ padding: '8px 20px', borderRadius: 8, background: 'var(--grad-cta)', border: '1px solid var(--gbd)', color: 'var(--ink)', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, boxShadow: 'var(--glow)' }}>
              <I n="plug" s={13} c="#05080f" />
              Connect
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Integration Card ─────────────────────────────────────────────────────────
function IntegrationCard({ intg, isConnected, locked, onAction, onDisconnect }) {
  const catIcon = CATEGORY_ICONS[intg.category] || 'plug';
  return (
    <div style={{ ...card, padding: 18, display: 'flex', flexDirection: 'column', gap: 13, transition: 'border-color .15s', position: 'relative' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = isConnected ? 'var(--gbd)' : 'rgba(var(--accent-rgb),0.3)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--bd)'}
    >
      {isConnected && (
        <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 20, background: 'var(--gbg)', border: '1px solid var(--gbd)', fontSize: 10, fontWeight: 700, color: 'var(--green)' }}>
          <I n="checkc" s={10} c="var(--green)" /> Connected
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <LogoBadge name={intg.name} />
        <div style={{ flex: 1, minWidth: 0, paddingRight: isConnected ? 80 : 0 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--t1)' }}>{intg.name}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 20, background: intg.pricing === 'free' ? 'var(--gbg)' : 'rgba(245,158,11,0.1)', border: `1px solid ${intg.pricing === 'free' ? 'var(--gbd)' : 'rgba(245,158,11,0.3)'}`, color: intg.pricing === 'free' ? 'var(--green)' : '#fbbf24' }}>
              {intg.pricing}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--t3)' }}>
              <I n={catIcon} s={10} c="var(--t3)" />
              {intg.category}
            </span>
          </div>
        </div>
      </div>

      <p style={{ fontSize: 12.5, color: 'var(--t2)', lineHeight: 1.6, flex: 1 }}>{intg.description}</p>

      <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
        {intg.actions.filter(a => a !== 'Connect' || !isConnected).map(a => {
          const isPrimary = a === 'Connect';
          const isLockedConnect = isPrimary && locked;
          return (
            <button key={a} onClick={() => onAction(a, intg)}
              style={{ padding: '6px 12px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, transition: 'opacity .15s, background .15s', background: isLockedConnect ? 'rgba(245,158,11,0.12)' : isPrimary ? 'var(--green)' : 'rgba(255,255,255,0.05)', color: isLockedConnect ? '#fbbf24' : isPrimary ? '#05080f' : 'var(--t2)', border: isLockedConnect ? '1px solid rgba(245,158,11,0.3)' : isPrimary ? '1px solid var(--gbd)' : '1px solid var(--bd)', boxShadow: isPrimary && !isLockedConnect ? 'var(--glow)' : 'none' }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.82'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              {a === 'Watch Video' && <I n="play" s={11} c="var(--t2)" />}
              {isLockedConnect && <I n="sparkl" s={11} c="#fbbf24" />}
              {isPrimary && !isLockedConnect && <I n="plug" s={11} c="#05080f" />}
              {isLockedConnect ? 'Upgrade' : a}
            </button>
          );
        })}
        {isConnected && (
          <button onClick={() => onDisconnect(connectionKey(intg))}
            style={{ padding: '6px 12px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', display: 'flex', alignItems: 'center', gap: 5, transition: 'opacity .15s' }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.82'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            <I n="ban" s={11} c="#f87171" />
            Disconnect
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main View ────────────────────────────────────────────────────────────────
// Effects run twice in dev (StrictMode); an OAuth reference is single-use.
const claimedOAuthPending = new Set();

export default function IntegrationsView() {
  const [connected, setConnected] = useState({});
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [connectModal, setConnectModal] = useState(null);
  const [infoModal, setInfoModal] = useState(null);
  const [upgradeModal, setUpgradeModal] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [oauthBanner, setOauthBanner] = useState(null);
  const [loadError, setLoadError] = useState(null);
  // Free integrations connect on every plan; paid ones need the plan's
  // `integrations` feature flag (PRO/ENTERPRISE) — mirrors the backend gate
  // in integrations.controller.js so the UI never promises what the API
  // will then 403 on.
  const [paidUnlocked, setPaidUnlocked] = useState(true);
  const isLocked = (intg) => intg.pricing === 'paid' && !paidUnlocked;

  // Both throw on failure (network error, expired/invalid session, non-2xx
  // response) instead of quietly falling back to an empty/default value —
  // a silent fallback here previously rendered as "nothing is connected and
  // everything paid is unlocked", which looks like real state instead of a
  // failed request.
  async function loadIntegrations() {
    const res = await wFetch('/integrations');
    if (!res.ok) throw new Error(`Could not load your connected integrations (${res.status}). Try signing out and back in.`);
    const rows = await res.json();
    const map = {};
    (Array.isArray(rows) ? rows : []).forEach(r => { map[r.provider] = r; });
    setConnected(map);
  }

  async function loadSubscription() {
    const res = await wFetch('/subscription');
    if (!res.ok) throw new Error(`Could not load your plan (${res.status}). Try signing out and back in.`);
    const data = await res.json();
    setPaidUnlocked(!!data?.plan?.features?.integrations);
  }

  async function loadAll() {
    setLoadError(null);
    try {
      await Promise.all([loadIntegrations(), loadSubscription()]);
    } catch (e) {
      setLoadError(e.message || 'Could not load your integrations. Please try again.');
    }
  }

  // Load real, workspace-scoped connections from the backend on mount, and
  // surface any OAuth callback result passed back as query params.
  useEffect(() => {
    loadAll();

    // Parse ?oauth_connected= / ?oauth_error=&provider= from the callback redirect.
    const q = new URLSearchParams(window.location.search);
    // The provider callback only parks the authorization; it is finished here,
    // signed in, so the tokens can only land in the workspace of the person who
    // started the connection.
    const pending = q.get('oauth_pending');
    const pendingProvider = q.get('provider');
    if (pending && pendingProvider && !claimedOAuthPending.has(pending)) {
      claimedOAuthPending.add(pending);
      window.history.replaceState({}, '', window.location.pathname);
      wFetch(`/integrations/oauth/${encodeURIComponent(pendingProvider)}/complete`, { method: 'POST', body: JSON.stringify({ pending }) })
        .then(async (res) => {
          const d = await res.json().catch(() => ({}));
          if (res.ok) setOauthBanner({ ok: `Connected ${pendingProvider} successfully.` });
          else setOauthBanner({ error: `${d.error || 'The connection could not be completed.'} (${pendingProvider})` });
          loadIntegrations().catch(e => setLoadError(e.message));
        })
        .catch(e => setOauthBanner({ error: e.message || 'The connection could not be completed.' }));
    }
    if (q.get('oauth_connected')) {
      setOauthBanner({ ok: `Connected ${q.get('oauth_connected')} successfully.` });
    } else if (q.get('oauth_error')) {
      const map = { missing_code: 'The provider did not return an authorization code.', invalid_state: 'This connection request expired — please try again.', exchange_failed: 'Token exchange with the provider failed. Check the app credentials.' };
      setOauthBanner({ error: `${map[q.get('oauth_error')] || q.get('oauth_error')}${q.get('provider') ? ` (${q.get('provider')})` : ''}` });
    }
    if (q.get('oauth_connected') || q.get('oauth_error')) {
      // Clean the URL and reload the connection list.
      window.history.replaceState({}, '', window.location.pathname);
      loadIntegrations().catch(e => setLoadError(e.message));
    }
  }, []);

  const filtered = INTEGRATIONS.filter(intg => {
    const matchCat = activeCategory === 'All' || intg.category === activeCategory;
    const q = search.toLowerCase();
    const matchSearch = !q || intg.name.toLowerCase().includes(q) || intg.category.toLowerCase().includes(q) || intg.description.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  function handleAction(action, intg) {
    if (action === 'Watch Video') {
      const q = encodeURIComponent(intg.videoQuery || `${intg.name} WhatsApp integration`);
      window.open(`https://www.youtube.com/results?search_query=${q}`, '_blank', 'noopener,noreferrer');
    } else if (action === 'Connect') {
      if (isLocked(intg)) setUpgradeModal(intg);
      else setConnectModal(intg);
    } else {
      setInfoModal(intg);
    }
  }

  async function handleSave(id, payload) {
    setSaveError(null);
    try {
      const res = await wFetch(`/integrations/${encodeURIComponent(id)}`, { method: 'POST', body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) {
        // The plan may have changed server-side since this page loaded — fall
        // back to the same upgrade prompt the client-side gate would have shown.
        if (data.code === 'PLAN_FEATURE_LOCKED') {
          setConnectModal(null);
          setUpgradeModal(INTEGRATIONS.find(i => i.id === id) || { id, name: id, category: '' });
          return;
        }
        setSaveError(data.error || `Could not connect (${res.status})`);
        return;
      }
      setConnected(prev => ({ ...prev, [id]: data }));
      setConnectModal(null);
      if (data.status === 'PENDING') {
        const name = INTEGRATIONS.find(i => i.id === id)?.name || id;
        setOauthBanner({ ok: `${name} can't be connected directly yet — your request has been recorded and we'll enable it for this workspace.` });
      }
    } catch (e) {
      setSaveError(e.message);
    }
  }

  // Start the real OAuth flow for a backend provider id. Returns 'redirecting'
  // when it navigates away, otherwise surfaces the server's error (e.g. the
  // provider isn't configured on this server).
  handleSave.startOAuth = async (backendProvider, body) => {
    setSaveError(null);
    try {
      const res = await wFetch(`/integrations/oauth/${encodeURIComponent(backendProvider)}/start`, { method: 'POST', body: JSON.stringify(body || {}) });
      const data = await res.json();
      if (!res.ok || !data.url) {
        if (data.code === 'PLAN_FEATURE_LOCKED') {
          setConnectModal(null);
          setUpgradeModal(connectModal || { id: backendProvider, name: backendProvider, category: '' });
          return 'error';
        }
        setSaveError(data.error || `Could not start OAuth (${res.status})`);
        return 'error';
      }
      // Only ever navigate to an https provider consent page — never to
      // whatever scheme a response happens to carry (javascript:, data:, …).
      let target;
      try { target = new URL(data.url); } catch { target = null; }
      if (!target || target.protocol !== 'https:') {
        setSaveError('The provider returned an invalid authorization URL.');
        return 'error';
      }
      window.location.assign(target.href);
      return 'redirecting';
    } catch (e) {
      setSaveError(e.message);
      return 'error';
    }
  };

  async function handleDisconnect(id) {
    const name = INTEGRATIONS.find(i => connectionKey(i) === id)?.name || id;
    if (!window.confirm(`Disconnect ${name}? Its stored credentials will be deleted.`)) return;
    try {
      const res = await wFetch(`/integrations/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) {
        setConnected(prev => { const u = { ...prev }; delete u[id]; return u; });
        setOauthBanner({ ok: `Disconnected ${name}.` });
      } else {
        const d = await res.json().catch(() => ({}));
        setOauthBanner({ error: d.error || `Could not disconnect ${name} (${res.status}).` });
      }
    } catch (e) {
      setOauthBanner({ error: e.message || `Could not disconnect ${name}.` });
    }
  }

  function openConnectFromInfo(intg) {
    setInfoModal(null);
    if (isLocked(intg)) setUpgradeModal(intg);
    else setConnectModal(intg);
  }

  const connectedCount = Object.keys(connected).length;

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Header */}
      <div className="dash-page-head" style={{ height: 58, borderBottom: '1px solid var(--bd)', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 16, flexShrink: 0, background: 'var(--surf)' }}>
        <MobileNavButton />
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 16, color: 'var(--t1)', letterSpacing: '-.02em' }}>Integrations</h1>
          <p style={{ fontSize: 11.5, color: 'var(--t2)', marginTop: 1 }}>
            Connect your favourite apps · <span style={{ color: 'var(--green)', fontWeight: 600 }}>{connectedCount} connected</span>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--bd)', width: 220 }}>
          <I n="search" s={13} c="var(--t2)" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search integrations…"
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: 13, color: 'var(--t1)', fontFamily: 'inherit' }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
              <I n="x" s={12} c="var(--t3)" />
            </button>
          )}
        </div>
      </div>

      <div className="dash-page" style={{ flex: 1, overflowY: 'auto', padding: '20px 28px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {loadError && (
          <div style={{ padding: '11px 15px', borderRadius: 8, border: '1px solid rgba(239,68,68,.25)', background: 'rgba(239,68,68,.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ fontSize: 12.5, color: '#f87171' }}>{loadError}</span>
            <button onClick={loadAll} style={{ padding: '5px 12px', borderRadius: 7, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--bd)', color: 'var(--t2)', fontSize: 12, fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
              Retry
            </button>
          </div>
        )}
        {oauthBanner && (
          <div style={{ padding: '11px 15px', borderRadius: 8, border: `1px solid ${oauthBanner.error ? 'rgba(239,68,68,.25)' : 'var(--gbd)'}`, background: oauthBanner.error ? 'rgba(239,68,68,.06)' : 'var(--gbg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12.5, color: oauthBanner.error ? '#f87171' : 'var(--green)' }}>{oauthBanner.error || oauthBanner.ok}</span>
            <span onClick={() => setOauthBanner(null)} style={{ cursor: 'pointer', color: 'var(--t3)', fontSize: 16, lineHeight: 1 }}>×</span>
          </div>
        )}
        {saveError && (
          <div style={{ padding: '11px 15px', borderRadius: 8, border: '1px solid rgba(239,68,68,.25)', background: 'rgba(239,68,68,.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12.5, color: '#f87171' }}>{saveError}</span>
            <span onClick={() => setSaveError(null)} style={{ cursor: 'pointer', color: 'var(--t3)', fontSize: 16, lineHeight: 1 }}>×</span>
          </div>
        )}

        {/* Category chips */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => {
            const on = activeCategory === cat;
            const count = cat === 'All' ? INTEGRATIONS.length : INTEGRATIONS.filter(i => i.category === cat).length;
            return (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                style={{ padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: on ? 700 : 500, cursor: 'pointer', transition: 'all .15s', background: on ? 'var(--green)' : 'rgba(255,255,255,0.04)', color: on ? '#05080f' : 'var(--t2)', border: on ? '1px solid var(--gbd)' : '1px solid var(--bd)' }}>
                {cat}
                <span style={{ marginLeft: 5, opacity: 0.65, fontSize: 11 }}>{count}</span>
              </button>
            );
          })}
        </div>

        {/* Stats bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 12, color: 'var(--t2)' }}>
            Showing <strong style={{ color: 'var(--t1)' }}>{filtered.length}</strong> of {INTEGRATIONS.length} integrations
          </span>
          <div style={{ flex: 1, height: 1, background: 'var(--bd)' }} />
          <span style={{ fontSize: 11, color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
            {INTEGRATIONS.filter(i => i.pricing === 'free').length} Free
          </span>
          <span style={{ fontSize: 11, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fbbf24', display: 'inline-block' }} />
            {INTEGRATIONS.filter(i => i.pricing === 'paid').length} Paid
          </span>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', gap: 14, color: 'var(--t2)' }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--surf)', border: '1px solid var(--bd)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <I n="search" s={22} c="var(--t2)" />
            </div>
            <p style={{ fontSize: 14, color: 'var(--t2)' }}>No integrations match your search.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 14 }}>
            {filtered.map(intg => (
              <IntegrationCard
                key={intg.id}
                intg={intg}
                isConnected={isLive(connected[connectionKey(intg)])}
                locked={isLocked(intg)}
                onAction={handleAction}
                onDisconnect={handleDisconnect}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {connectModal && (
        <ConnectModal
          intg={connectModal}
          onClose={() => setConnectModal(null)}
          onSave={handleSave}
        />
      )}
      {infoModal && (
        <InfoModal
          intg={infoModal}
          isConnected={isLive(connected[connectionKey(infoModal)])}
          locked={isLocked(infoModal)}
          onClose={() => setInfoModal(null)}
          onConnectClick={() => openConnectFromInfo(infoModal)}
          onUpgradeClick={() => openConnectFromInfo(infoModal)}
        />
      )}
      {upgradeModal && (
        <UpgradeModal
          intg={upgradeModal}
          onClose={() => setUpgradeModal(null)}
        />
      )}
    </div>
  );
}
