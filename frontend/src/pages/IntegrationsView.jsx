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
    id: 'paypal', name: 'PayPal', pricing: 'paid', category: 'Payment Provider',
    description: 'Accept PayPal payments worldwide and send instant payment links and order confirmations on WhatsApp',
    features: ['Instant PayPal checkout links', 'Multi-currency global payments', 'Real-time payment webhook confirmation'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'PayPal WhatsApp checkout integration tutorial',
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
    id: 'shiprocket', name: 'Shiprocket', pricing: 'free', category: 'e-Commerce Platform',
    description: 'Automate e-commerce shipping, generate AWB tracking numbers, and send live WhatsApp dispatch updates',
    features: ['Automated shipment generation', 'Real-time AWB tracking on WhatsApp', 'Multi-courier courier allocation'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Shiprocket WhatsApp integration tutorial',
  },
  {
    id: 'delhivery', name: 'Delhivery', pricing: 'free', category: 'e-Commerce Platform',
    description: 'Connect Delhivery logistics to generate waybills and notify customers of package status on WhatsApp',
    features: ['Instant waybill generation', 'Doorstep delivery tracking updates', 'Express shipping sync'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Delhivery WhatsApp integration tutorial',
  },
  {
    id: 'amazon-seller', name: 'Amazon Seller Central', pricing: 'paid', category: 'e-Commerce Platform',
    description: 'Amazon SP-API integration to manage Merchant and FBA orders, stock levels, and customer updates',
    features: ['Amazon Selling Partner API (SP-API)', 'Order & inventory status tracking', 'Customer communication management'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Amazon Seller Central integration tutorial',
  },
  {
    id: 'facebook-lead', name: 'Meta Lead Ads', pricing: 'paid', category: 'Ads Platform',
    description: 'As soon as a lead fills a Facebook/Instagram lead form, add them to Svann and trigger automated follow-ups',
    features: ['Instant lead capture to contacts', 'Automated welcome WhatsApp message', 'Lead nurturing sequences'],
    actions: ['Connect'],
    videoQuery: 'Facebook Lead Form WhatsApp integration tutorial',
  },
  {
    id: 'google-ads', name: 'Google Ads', pricing: 'paid', category: 'Ads Platform',
    description: 'Sync high-intent WhatsApp leads and offline conversions with Google Ads Customer Match audiences',
    features: ['Customer Match audience sync', 'Offline conversion tracking', 'Enhanced conversion data mapping'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Google Ads offline conversions WhatsApp integration',
  },
  {
    id: 'linkedin', name: 'LinkedIn Lead Gen Forms', pricing: 'paid', category: 'Ads Platform',
    description: 'Capture B2B leads from LinkedIn Sponsored Content campaigns directly into WhatsApp outreach workflows',
    features: ['Instant B2B lead ingestion', 'Executive contact qualification', 'Immediate automated WhatsApp intro'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'LinkedIn Lead Gen Forms WhatsApp integration',
  },
  {
    id: 'mailchimp', name: 'Mailchimp', pricing: 'paid', category: 'Marketing Platform',
    description: 'Sync newsletter audiences, tags, and email campaign subscribers with WhatsApp messaging lists',
    features: ['Bi-directional subscriber sync', 'Audience tag synchronization', 'Cross-channel email & WhatsApp sequences'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Mailchimp WhatsApp integration tutorial',
  },
  {
    id: 'brevo', name: 'Brevo', pricing: 'paid', category: 'Marketing Platform',
    description: 'Connect Brevo (formerly Sendinblue) contacts, email subscribers, and transactional marketing lists',
    features: ['Contact attribute sync', 'Multi-channel marketing automation', 'Transactional campaign sync'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Brevo WhatsApp marketing integration',
  },
  {
    id: 'activecampaign', name: 'ActiveCampaign', pricing: 'paid', category: 'Marketing Platform',
    description: 'Trigger advanced marketing automation sequences across ActiveCampaign contacts and WhatsApp conversations',
    features: ['Automated deal & contact sync', 'Trigger ActiveCampaign automations', 'Event & tag tracking'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'ActiveCampaign WhatsApp automation tutorial',
  },
  {
    id: 'klaviyo', name: 'Klaviyo', pricing: 'paid', category: 'Marketing Platform',
    description: 'Sync e-commerce customer profiles, VIP lists, and purchase events between Klaviyo and WhatsApp',
    features: ['Customer profile enrichment', 'Segment & list synchronization', 'Post-purchase automated messaging'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Klaviyo WhatsApp integration tutorial',
  },
  {
    id: 'typeform', name: 'Typeform', pricing: 'paid', category: 'Marketing Platform',
    description: 'Automatically capture Typeform survey & quiz responses and trigger personalized WhatsApp follow-ups',
    features: ['Form submission to contact conversion', 'Conditional answer routing', 'Instant quiz result notification'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Typeform WhatsApp integration tutorial',
  },
  {
    id: 'google-forms', name: 'Google Forms', pricing: 'free', category: 'Marketing Platform',
    description: 'Connect Google Forms to automatically create Svann contacts and send instant WhatsApp confirmation messages',
    features: ['Google Forms webhook ingestion', 'Spreadsheet-linked sync', 'Free automated confirmations'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Google Forms WhatsApp notifications tutorial',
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
    id: 'leadsquared', name: 'LeadSquared', pricing: 'paid', category: 'CRM Platform',
    description: 'Sync WhatsApp leads and conversations directly into LeadSquared CRM with real-time activity capture',
    features: ['Instant Lead Capture to LeadSquared', 'Auto-update lead stage & attributes', 'WhatsApp communication history'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'LeadSquared WhatsApp integration tutorial',
  },
  {
    id: 'freshsales', name: 'Freshsales', pricing: 'paid', category: 'CRM Platform',
    description: 'Engage website & WhatsApp prospects and automatically create contacts and deals in Freshsales',
    features: ['Automatic contact & lead creation', 'Deal pipeline sync', 'Sales activity timeline in Freshworks'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Freshsales WhatsApp integration',
  },
  {
    id: 'pipedrive', name: 'Pipedrive', pricing: 'paid', category: 'CRM Platform',
    description: 'Turn WhatsApp conversations into actionable Pipedrive deals and track sales pipelines with ease',
    features: ['Person and lead auto-creation', 'Deal creation on chat qualification', 'Two-way sync updates'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Pipedrive WhatsApp integration tutorial',
  },
  {
    id: 'dynamics-365', name: 'Microsoft Dynamics 365 Sales', pricing: 'paid', category: 'CRM Platform',
    description: 'Enterprise integration with Microsoft Dynamics 365 to capture leads and log interactions',
    features: ['Enterprise Lead & Contact creation', 'Dataverse Web API integration', 'Automated CRM workflow triggers'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Microsoft Dynamics 365 WhatsApp integration',
  },
  {
    id: 'kylas', name: 'Kylas CRM', pricing: 'paid', category: 'CRM Platform',
    description: 'Capture inbound WhatsApp inquiries directly into Kylas CRM and assign them to your sales team',
    features: ['Real-time lead ingestion to Kylas', 'Automatic sales rep assignment', 'WhatsApp status tracking'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Kylas CRM WhatsApp integration tutorial',
  },
  {
    id: 'zoho-bigin', name: 'Zoho Bigin CRM', pricing: 'paid', category: 'CRM Platform',
    description: 'Create/Update users and send automatic WhatsApp notifications upon Contact/Company creation or updation',
    features: ['Pipeline stage WhatsApp alerts', 'Auto-create contacts from WhatsApp', 'Company-level notifications'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Zoho Bigin WhatsApp integration',
  },
  {
    id: 'monday-crm', name: 'Monday Sales CRM', pricing: 'paid', category: 'CRM Platform',
    description: 'Add new WhatsApp leads directly onto your Monday.com sales pipeline boards and automate tasks',
    features: ['Item creation on Monday.com boards', 'Live lead column updates', 'Automated sales notifications'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Monday.com CRM WhatsApp integration',
  },
  {
    id: 'sap-sales-cloud', name: 'SAP Sales Cloud', pricing: 'paid', category: 'CRM Platform',
    description: 'Enterprise C4C lead integration connecting WhatsApp conversations with SAP Sales Cloud',
    features: ['OData lead collection sync', 'Enterprise account association', 'Sales lead tracking in SAP'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'SAP Sales Cloud integration tutorial',
  },
  {
    id: 'oracle-sales-cloud', name: 'Oracle Sales Cloud', pricing: 'paid', category: 'CRM Platform',
    description: 'Capture high-value leads from WhatsApp conversations directly into Oracle CX Sales Cloud',
    features: ['Oracle CX REST API integration', 'Contact & Lead mapping', 'Opportunity pipeline tracking'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Oracle Sales Cloud integration tutorial',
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
    id: 'sap-s4hana', name: 'SAP S/4HANA', pricing: 'paid', category: 'ERP & Business',
    description: 'Enterprise SAP S/4HANA integration for customer master data and automated sales order generation via WhatsApp',
    features: ['Bi-directional customer master sync', 'Automated sales order creation', 'Live order status updates'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'SAP S/4HANA integration tutorial',
  },
  {
    id: 'sap-business-one', name: 'SAP Business One', pricing: 'paid', category: 'ERP & Business',
    description: 'Connect SAP Business One Service Layer to create Business Partners and Orders directly from WhatsApp',
    features: ['Business Partner auto-creation', 'Sales Order generation on checkout', 'Direct Service Layer integration'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'SAP Business One integration tutorial',
  },
  {
    id: 'netsuite', name: 'Oracle NetSuite', pricing: 'paid', category: 'ERP & Business',
    description: 'SuiteTalk REST integration to sync customer accounts, sales orders, and invoices with Oracle NetSuite',
    features: ['Token-Based Authentication (TBA)', 'Customer & Company sync', 'Sales Order & Invoice creation'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'NetSuite WhatsApp integration',
  },
  {
    id: 'oracle-fusion-erp', name: 'Oracle Fusion Cloud ERP', pricing: 'paid', category: 'ERP & Business',
    description: 'Cloud Financials & Supply Chain integration to capture invoices and customer receipts in Oracle ERP',
    features: ['Receivables invoice integration', 'Standard receipt creation', 'Multi-ledger enterprise support'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Oracle Fusion Cloud ERP integration',
  },
  {
    id: 'dynamics-365-bc', name: 'Microsoft Dynamics 365 Business Central', pricing: 'paid', category: 'ERP & Business',
    description: 'Sync customers, items, and sales invoices directly with Microsoft Dynamics 365 Business Central',
    features: ['Customer sync via Dataverse', 'Sales invoice automation', 'Real-time item catalog sync'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Dynamics 365 Business Central integration',
  },
  {
    id: 'odoo', name: 'Odoo ERP', pricing: 'paid', category: 'ERP & Business',
    description: 'Integrate Odoo to auto-create partner contacts, customer invoices, and quotations from WhatsApp conversations',
    features: ['Partner contact sync', 'Invoice & quotation creation', 'JSON-RPC native API support'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Odoo WhatsApp integration',
  },
  {
    id: 'erpnext', name: 'ERPNext', pricing: 'paid', category: 'ERP & Business',
    description: 'Open-source Frappe & ERPNext integration for customer masters, sales orders, and delivery notes',
    features: ['Customer auto-creation', 'Sales Invoice generation', 'Frappe Token API authentication'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'ERPNext WhatsApp integration',
  },
  {
    id: 'tallyprime', name: 'TallyPrime', pricing: 'paid', category: 'ERP & Business',
    description: 'Export ledgers and sales vouchers directly into TallyPrime via native XML connector',
    features: ['Sundry Debtors ledger creation', 'Sales voucher export', 'Tally XML gateway integration'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'TallyPrime WhatsApp integration tutorial',
  },
  {
    id: 'zoho-inventory', name: 'Zoho Inventory', pricing: 'paid', category: 'ERP & Business',
    description: 'Sync customer orders, track stock availability, and manage items with Zoho Inventory',
    features: ['Order to Zoho Inventory sync', 'Stock level checks for forms', 'Multi-warehouse stock support'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Zoho Inventory WhatsApp integration',
  },
  {
    id: 'marg-erp', name: 'Marg ERP', pricing: 'paid', category: 'ERP & Business',
    description: 'Connect retail and distribution billing with Marg ERP for ledger creation and sale invoice dispatch',
    features: ['Retailer ledger synchronization', 'Sale invoice creation', 'Marg eBusiness API support'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Marg ERP integration tutorial',
  },
  {
    id: 'zoho-books', name: 'Zoho Books', pricing: 'paid', category: 'ERP & Business',
    description: 'Accounting software for businesses — send invoices, payment reminders & receipts via WhatsApp',
    features: ['Invoice delivery via WhatsApp', 'Payment receipt notifications', 'Overdue payment reminders'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Zoho Books WhatsApp integration',
  },
  {
    id: 'quickbooks', name: 'QuickBooks Online', pricing: 'paid', category: 'ERP & Business',
    description: 'Intuit QuickBooks Online integration to sync customer accounts, sales receipts, and invoices',
    features: ['Customer account creation', 'Sales invoice generation', 'Direct Intuit OAuth integration'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'QuickBooks Online WhatsApp integration',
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
    id: 'darwinbox', name: 'Darwinbox', pricing: 'paid', category: 'HRMS & Recruitment',
    description: 'Enterprise HRMS integration to send onboarding journeys, employee notifications, and leave approvals via WhatsApp',
    features: ['Automated candidate interview alerts', 'Employee directory sync', 'Leave and attendance notifications'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Darwinbox WhatsApp integration tutorial',
  },
  {
    id: 'keka', name: 'Keka HR', pricing: 'paid', category: 'HRMS & Recruitment',
    description: 'Connect Keka HR to send payslip alerts, interview updates, and time-off approvals directly to employees',
    features: ['Payslip & tax document notifications', 'Candidate recruitment pipeline updates', 'Employee profile sync'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Keka HR WhatsApp integration',
  },
  {
    id: 'zoho-people', name: 'Zoho People', pricing: 'paid', category: 'HRMS & Recruitment',
    description: 'Automate HR workflows, daily attendance check-ins, and employee self-service notifications on WhatsApp',
    features: ['Attendance & check-in reminders', 'Leave request notifications', 'Employee records synchronization'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Zoho People WhatsApp integration tutorial',
  },
  {
    id: 'workday', name: 'Workday', pricing: 'paid', category: 'HRMS & Recruitment',
    description: 'Enterprise Human Capital Management integration with Workday to deliver candidate updates and HR alerts',
    features: ['Enterprise candidate status sync', 'Workday HCM REST integration', 'Secure employee notifications'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Workday WhatsApp integration tutorial',
  },
  {
    id: 'bamboohr', name: 'BambooHR', pricing: 'paid', category: 'HRMS & Recruitment',
    description: 'Send automated hiring updates, employee announcements, and time-off confirmations via BambooHR',
    features: ['Applicant tracking system (ATS) sync', 'Employee directory integration', 'Time-off request alerts'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'BambooHR WhatsApp integration tutorial',
  },
  {
    id: 'greenhouse', name: 'Greenhouse', pricing: 'paid', category: 'HRMS & Recruitment',
    description: 'Engage job candidates instantly on WhatsApp through Greenhouse Harvest API recruitment workflows',
    features: ['Candidate interview scheduling alerts', 'Recruitment stage movement notifications', 'Instant applicant follow-ups'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Greenhouse WhatsApp recruitment integration',
  },
  {
    id: 'lever', name: 'Lever', pricing: 'paid', category: 'HRMS & Recruitment',
    description: 'Connect Lever ATS to speed up candidate hiring cycles with high-response WhatsApp outreach',
    features: ['Job applicant auto-messaging', 'Candidate stage progression alerts', 'Interview feedback collection'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Lever WhatsApp recruitment integration',
  },
  {
    id: 'zoho-recruit', name: 'Zoho Recruit', pricing: 'paid', category: 'HRMS & Recruitment',
    description: 'Staffing and recruitment platform integration to sync job openings and candidate interviews with WhatsApp',
    features: ['Candidate interview confirmations', 'Automated job alert broadcasts', 'Resume & portfolio ingestion'],
    actions: ['Know More', 'Connect'],
    videoQuery: 'Zoho Recruit WhatsApp integration tutorial',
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
  'paypal':           { type: 'apikey',  fields: [{ key: 'client_id', label: 'Client ID', placeholder: 'PayPal Client ID' }, { key: 'client_secret', label: 'Secret Key', placeholder: 'Enter Client Secret', password: true }] },
  'pabbly':           { type: 'webhook', hint: 'In your Pabbly Connect workflow, add an "API by Pabbly" action that POSTs to this URL.' },
  'integromat':       { type: 'webhook', hint: 'In your Make (Integromat) scenario, add an HTTP "Make a request" module that POSTs to this URL.' },
  'zapier':           { type: 'webhook', hint: 'In your Zap, add a "Webhooks by Zapier" POST action that sends to this URL.' },
  'google-sheets':    { type: 'oauth',   provider: 'Google' },
  'shopify-sales':    { type: 'apikey',  fields: [{ key: 'shop_url', label: 'Shop URL', placeholder: 'yourstore.myshopify.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Your Shopify Admin API key' }, { key: 'api_secret', label: 'API Secret Key', placeholder: 'Enter your API secret key', password: true }] },
  'shopify-marketing':{ type: 'apikey',  fields: [{ key: 'shop_url', label: 'Shop URL', placeholder: 'yourstore.myshopify.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Your Shopify Admin API key' }, { key: 'api_secret', label: 'API Secret Key', placeholder: 'Enter your API secret key', password: true }] },
  'woocommerce':      { type: 'apikey',  fields: [{ key: 'site_url', label: 'Site URL', placeholder: 'https://yourstore.com' }, { key: 'consumer_key', label: 'Consumer Key', placeholder: 'ck_xxxxxxxxxxxx' }, { key: 'consumer_secret', label: 'Consumer Secret', placeholder: 'cs_xxxxxxxxxxxx', password: true }] },
  'yampi':            { type: 'apikey',  fields: [{ key: 'api_key', label: 'API Key', placeholder: 'Your Yampi API key' }, { key: 'store_alias', label: 'Store Alias', placeholder: 'yourstore' }] },
  'shiprocket':       { type: 'apikey',  fields: [{ key: 'email', label: 'Shiprocket Email', placeholder: 'user@example.com' }, { key: 'password', label: 'Password', placeholder: 'Enter password', password: true }, { key: 'token', label: 'Permanent Token (Optional)', placeholder: 'Paste permanent token', password: true }] },
  'delhivery':        { type: 'apikey',  fields: [{ key: 'api_token', label: 'Delhivery API Token', placeholder: 'Enter API Token', password: true }] },
  'amazon-seller':    { type: 'apikey',  fields: [{ key: 'seller_id', label: 'Seller ID (Merchant ID)', placeholder: 'AXXXXXXXXXXXX' }, { key: 'marketplace_id', label: 'Marketplace ID', placeholder: 'A21TJRUUN4KGV' }, { key: 'access_token', label: 'LWA Access Token / Refresh Token', placeholder: 'Atzr|...', password: true }] },
  'facebook-lead':    { type: 'oauth',   provider: 'Facebook' },
  'google-ads':       { type: 'apikey',  fields: [{ key: 'customer_id', label: 'Google Ads Customer ID', placeholder: '123-456-7890' }, { key: 'developer_token', label: 'Developer Token', placeholder: 'Enter Developer Token', password: true }] },
  'linkedin':         { type: 'apikey',  fields: [{ key: 'access_token', label: 'OAuth Access Token', placeholder: 'Enter OAuth token', password: true }, { key: 'account_id', label: 'Ad Account ID (Optional)', placeholder: 'e.g. 500000000' }] },
  'mailchimp':        { type: 'apikey',  fields: [{ key: 'api_key', label: 'Mailchimp API Key', placeholder: 'md-xxxxxxxx-us1' }, { key: 'server_prefix', label: 'Server Prefix', placeholder: 'us1' }] },
  'brevo':            { type: 'apikey',  fields: [{ key: 'api_key', label: 'Brevo API Key (v3)', placeholder: 'xkeysib-...', password: true }] },
  'activecampaign':   { type: 'apikey',  fields: [{ key: 'account_url', label: 'Account API URL', placeholder: 'https://yourname.api-us1.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Enter API Key', password: true }] },
  'klaviyo':          { type: 'apikey',  fields: [{ key: 'api_key', label: 'Klaviyo Private API Key', placeholder: 'pk_...', password: true }] },
  'typeform':         { type: 'apikey',  fields: [{ key: 'api_token', label: 'Personal Access Token', placeholder: 'Enter Typeform Token', password: true }, { key: 'form_id', label: 'Form ID (Optional)', placeholder: 'e.g. abc123XY' }] },
  'google-forms':     { type: 'webhook', hint: 'In your Google Form script or sheet, send a POST request with the responder answers.' },
  'darwinbox':        { type: 'apikey',  fields: [{ key: 'org_id', label: 'Darwinbox Org ID', placeholder: 'org_xxx' }, { key: 'api_key', label: 'API Key', placeholder: 'Enter API Key', password: true }, { key: 'endpoint_url', label: 'Endpoint URL', placeholder: 'https://yourcompany.darwinbox.in' }] },
  'keka':             { type: 'apikey',  fields: [{ key: 'api_key', label: 'Keka API Key', placeholder: 'Enter API Key', password: true }, { key: 'client_id', label: 'Client ID', placeholder: 'Enter Client ID' }, { key: 'client_secret', label: 'Client Secret', placeholder: 'Enter Client Secret', password: true }] },
  'zoho-people':      { type: 'apikey',  fields: [{ key: 'access_token', label: 'OAuth Access Token', placeholder: 'Enter Zoho token', password: true }, { key: 'org_id', label: 'Organization ID', placeholder: 'Enter Org ID' }] },
  'workday':          { type: 'apikey',  fields: [{ key: 'tenant_url', label: 'Workday Tenant URL', placeholder: 'https://wd2-impl-services1.workday.com' }, { key: 'client_id', label: 'Client ID', placeholder: 'Enter Client ID' }, { key: 'client_secret', label: 'Client Secret', placeholder: 'Enter Client Secret', password: true }] },
  'bamboohr':         { type: 'apikey',  fields: [{ key: 'subdomain', label: 'BambooHR Subdomain', placeholder: 'yourcompany' }, { key: 'api_key', label: 'API Key', placeholder: 'Enter API Key', password: true }] },
  'greenhouse':       { type: 'apikey',  fields: [{ key: 'api_key', label: 'Harvest API Key', placeholder: 'Enter Harvest API Key', password: true }] },
  'lever':            { type: 'apikey',  fields: [{ key: 'api_key', label: 'Lever API Key', placeholder: 'Enter Lever API Key', password: true }] },
  'zoho-recruit':     { type: 'apikey',  fields: [{ key: 'access_token', label: 'OAuth Access Token', placeholder: 'Enter Zoho token', password: true }, { key: 'org_id', label: 'Organization ID', placeholder: 'Enter Org ID' }] },
  'zoho-crm':         { type: 'apikey',  fields: [{ key: 'api_domain', label: 'Zoho API Domain', placeholder: 'https://www.zohoapis.com' }, { key: 'access_token', label: 'OAuth Token / API Key', placeholder: 'Enter Zoho token', password: true }] },
  'hubspot':          { type: 'apikey',  fields: [{ key: 'access_token', label: 'Private App Access Token', placeholder: 'pat-na1-xxxxxxxx', password: true }] },
  'salesforce':       { type: 'apikey',  fields: [{ key: 'instance_url', label: 'Salesforce Instance URL', placeholder: 'https://yourcompany.my.salesforce.com' }, { key: 'access_token', label: 'Access Token / Connected App Secret', placeholder: 'Enter Salesforce access token', password: true }] },
  'leadsquared':      { type: 'apikey',  fields: [{ key: 'access_key', label: 'Access Key', placeholder: 'u$r_xxxxxxxx' }, { key: 'secret_key', label: 'Secret Key', placeholder: 'Enter LeadSquared Secret Key', password: true }, { key: 'host', label: 'API Host', placeholder: 'api.leadsquared.com' }] },
  'freshsales':       { type: 'apikey',  fields: [{ key: 'domain', label: 'Freshsales Domain', placeholder: 'yourcompany.myfreshworks.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Your Freshsales API key', password: true }] },
  'freshworks-crm':   { type: 'apikey',  fields: [{ key: 'domain', label: 'Domain', placeholder: 'yourcompany.freshworks.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Your Freshworks API key', password: true }] },
  'pipedrive':        { type: 'apikey',  fields: [{ key: 'api_token', label: 'Personal API Token', placeholder: 'Enter your Pipedrive API token', password: true }, { key: 'company_domain', label: 'Company Domain', placeholder: 'yourcompany.pipedrive.com' }] },
  'dynamics-365':     { type: 'apikey',  fields: [{ key: 'resource_url', label: 'Dynamics Org URL', placeholder: 'yourorg.crm.dynamics.com' }, { key: 'access_token', label: 'OAuth Access Token / Secret', placeholder: 'Bearer token or secret', password: true }] },
  'kylas':            { type: 'apikey',  fields: [{ key: 'api_key', label: 'Kylas API Key', placeholder: 'Enter your Kylas API key', password: true }] },
  'zoho-bigin':       { type: 'apikey',  fields: [{ key: 'api_domain', label: 'Zoho API Domain', placeholder: 'https://www.zohoapis.com' }, { key: 'access_token', label: 'OAuth Token / Auth Token', placeholder: 'Enter Bigin token', password: true }] },
  'monday-crm':       { type: 'apikey',  fields: [{ key: 'api_token', label: 'Monday.com API Token', placeholder: 'Personal API token', password: true }, { key: 'board_id', label: 'Leads Board ID (Optional)', placeholder: 'e.g. 1234567890' }] },
  'sap-sales-cloud':  { type: 'apikey',  fields: [{ key: 'tenant_url', label: 'Tenant URL', placeholder: 'https://myXXXXXX.crm.ondemand.com' }, { key: 'username', label: 'Technical User / API Key', placeholder: 'API user' }, { key: 'password', label: 'Password / Secret', placeholder: 'Enter password or secret', password: true }] },
  'oracle-sales-cloud': { type: 'apikey', fields: [{ key: 'instance_url', label: 'Oracle CX Instance URL', placeholder: 'https://fa-xxxx-saasfaprod1.fa.ocs.oraclecloud.com' }, { key: 'api_key', label: 'API Key / Token', placeholder: 'Bearer token or API password', password: true }] },
  'freshdesk':        { type: 'apikey',  fields: [{ key: 'domain', label: 'Domain', placeholder: 'yourcompany.freshdesk.com' }, { key: 'api_key', label: 'API Key', placeholder: 'Your Freshdesk API key' }] },
  'zoho-billing':     { type: 'oauth',   provider: 'Zoho Billing' },
  'sap-s4hana':        { type: 'apikey',  fields: [{ key: 'api_url', label: 'SAP API URL', placeholder: 'https://my-s4hana.saps4.hanacloud.ondemand.com' }, { key: 'api_key', label: 'API Key (or Basic Auth)', placeholder: 'SAP API Key', password: true }, { key: 'username', label: 'Username', placeholder: 'COMM_USER' }, { key: 'password', label: 'Password', placeholder: 'Enter password', password: true }] },
  'sap-business-one':  { type: 'apikey',  fields: [{ key: 'service_url', label: 'Service Layer URL', placeholder: 'https://hanaserver:50000' }, { key: 'company_db', label: 'Company Database', placeholder: 'SBODEMO_US' }, { key: 'username', label: 'B1 User', placeholder: 'manager' }, { key: 'password', label: 'Password', placeholder: 'Enter password', password: true }] },
  'netsuite':          { type: 'apikey',  fields: [{ key: 'account_id', label: 'NetSuite Account ID', placeholder: '1234567_SB1' }, { key: 'token_id', label: 'TBA Token ID / Access Token', placeholder: 'Token ID or OAuth token', password: true }, { key: 'token_secret', label: 'Token Secret', placeholder: 'Enter token secret', password: true }] },
  'oracle-fusion-erp': { type: 'apikey',  fields: [{ key: 'instance_url', label: 'Oracle Fusion URL', placeholder: 'https://fa-xxxx-saasfaprod1.fa.ocs.oraclecloud.com' }, { key: 'api_key', label: 'API Key / Token (or Basic Auth)', placeholder: 'Bearer token', password: true }, { key: 'username', label: 'Username', placeholder: 'FIN_INTEGRATOR' }, { key: 'password', label: 'Password', placeholder: 'Enter password', password: true }] },
  'dynamics-365-bc':   { type: 'apikey',  fields: [{ key: 'tenant_id', label: 'Azure Tenant ID', placeholder: 'common or GUID' }, { key: 'environment', label: 'Environment Name', placeholder: 'production' }, { key: 'access_token', label: 'Access Token / Secret', placeholder: 'Bearer token or secret', password: true }] },
  'odoo':              { type: 'apikey',  fields: [{ key: 'url', label: 'Odoo Instance URL', placeholder: 'https://mycompany.odoo.com' }, { key: 'db', label: 'Database Name', placeholder: 'mycompany' }, { key: 'username', label: 'User Email', placeholder: 'admin@mycompany.com' }, { key: 'api_key', label: 'API Key / Password', placeholder: 'Enter Odoo API key', password: true }] },
  'erpnext':           { type: 'apikey',  fields: [{ key: 'site_url', label: 'ERPNext Site URL', placeholder: 'https://myerp.frappe.cloud' }, { key: 'api_key', label: 'API Key', placeholder: 'Frappe API Key' }, { key: 'api_secret', label: 'API Secret', placeholder: 'Enter API Secret', password: true }] },
  'tallyprime':        { type: 'apikey',  fields: [{ key: 'server_url', label: 'Tally XML Server URL', placeholder: 'http://localhost:9000 or Cloud Gateway' }] },
  'zoho-inventory':    { type: 'apikey',  fields: [{ key: 'org_id', label: 'Organization ID', placeholder: '70000001' }, { key: 'access_token', label: 'OAuth Token / Auth Token', placeholder: 'Enter Zoho token', password: true }] },
  'marg-erp':          { type: 'apikey',  fields: [{ key: 'company_code', label: 'Company Code', placeholder: 'MARG001' }, { key: 'api_key', label: 'API Key', placeholder: 'Enter Marg API Key', password: true }, { key: 'endpoint_url', label: 'Endpoint URL (Optional)', placeholder: 'https://api.margcompusoft.com' }] },
  'zoho-books':        { type: 'apikey',  fields: [{ key: 'org_id', label: 'Organization ID', placeholder: '80000001' }, { key: 'access_token', label: 'OAuth Token / Auth Token', placeholder: 'Enter Zoho Books token', password: true }] },
  'quickbooks':        { type: 'apikey',  fields: [{ key: 'realm_id', label: 'Company ID (realmId)', placeholder: '913035xxxxxxxx' }, { key: 'access_token', label: 'OAuth Access Token', placeholder: 'Bearer token', password: true }] },
  'judge-me':         { type: 'apikey',  fields: [{ key: 'private_token', label: 'Private Token', placeholder: 'Your Judge.me private token' }, { key: 'shop_domain', label: 'Shop Domain', placeholder: 'yourstore.myshopify.com' }] },
  'calendly':         { type: 'oauth',   provider: 'Calendly' },
  'wafeq':            { type: 'apikey',  fields: [{ key: 'api_key', label: 'API Key', placeholder: 'Your Wafeq API key' }, { key: 'organisation_id', label: 'Organisation ID', placeholder: 'wfq_org_xxxxxx' }] },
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
  'salesforce': 'salesforce',
  'zoho-crm': 'zoho-crm',
  'zoho-bigin': 'zoho-bigin',
  'pipedrive': 'pipedrive',
  'dynamics-365': 'dynamics-365',
  'monday-crm': 'monday-crm',
  'quickbooks': 'quickbooks',
  'zoho-books': 'zoho-books',
  'zoho-inventory': 'zoho-inventory',
  'dynamics-365-bc': 'dynamics-365-bc',
  'netsuite': 'netsuite',
  // Payments & E-commerce
  'paypal': 'paypal',
  'amazon-seller': 'amazon-seller',
  // Marketing & Lead Generation
  'linkedin': 'linkedin',
  'typeform': 'typeform',
  // HRMS & Recruitment
  'zoho-people': 'zoho-people',
  'zoho-recruit': 'zoho-recruit',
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
  'ERP & Business':          'db',
  'Helpdesk Platform':       'msg',
  'Billing Platform':        'note',
  'Product Review Platform': 'spark',
  'Scheduling Platform':     'bell',
  'Accounting Software':     'file',
  'Marketing Platform':      'mail',
  'HRMS & Recruitment':      'users',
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
  const [copied, setCopied] = useState(false);

  const setField = (key, val) => setValues(v => ({ ...v, [key]: val }));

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
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--bd)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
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
function IntegrationCard({ intg, isConnected, locked, onAction, onDisconnect, onSync, isSyncing }) {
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
        {isConnected && (intg.category === 'CRM Platform' || intg.category === 'ERP & Business' || intg.category === 'Marketing Platform' || intg.category === 'HRMS & Recruitment') && (
          <button onClick={() => onSync && onSync(intg)}
            disabled={isSyncing}
            style={{ padding: '6px 12px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: isSyncing ? 'not-allowed' : 'pointer', background: 'rgba(var(--accent-rgb),0.08)', border: '1px solid var(--bd)', color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 5, transition: 'opacity .15s' }}
            title={intg.category === 'ERP & Business' ? 'Sync contacts and master data to this ERP' : intg.category === 'Marketing Platform' ? 'Test marketing connection' : intg.category === 'HRMS & Recruitment' ? 'Test HRMS connection' : 'Sync latest leads to this CRM'}
          >
            <I n="sync" s={11} c="var(--green)" />
            {isSyncing ? 'Syncing…' : intg.category === 'ERP & Business' ? 'Sync ERP' : intg.category === 'Marketing Platform' ? 'Test Marketing' : intg.category === 'HRMS & Recruitment' ? 'Test HRMS' : 'Sync Leads'}
          </button>
        )}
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
  const [syncingProvider, setSyncingProvider] = useState(null);

  async function handleCrmSync(intg) {
    const key = connectionKey(intg);
    setSyncingProvider(key);
    setSaveError(null);
    try {
      let endpoint;
      if (intg.category === 'ERP & Business') {
        endpoint = `/integrations/erp/${key}/sync`;
      } else if (intg.category === 'Marketing Platform') {
        endpoint = `/integrations/marketing/${key}/test`;
      } else if (intg.category === 'HRMS & Recruitment') {
        endpoint = `/integrations/hrms/${key}/test`;
      } else {
        endpoint = `/integrations/crm/${key}/sync`;
      }
      const res = await wFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ limit: 50 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to sync');
      const label = intg.category === 'ERP & Business' ? 'customers/orders'
        : intg.category === 'Marketing Platform' ? 'marketing connection'
        : intg.category === 'HRMS & Recruitment' ? 'HRMS connection'
        : 'leads';
      setOauthBanner({ ok: `Successfully synced ${data.successful || 0} ${label} with ${intg.name}.` });
    } catch (err) {
      setSaveError(err.message || 'Sync failed');
    } finally {
      setSyncingProvider(null);
    }
  }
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
                onSync={handleCrmSync}
                isSyncing={syncingProvider === connectionKey(intg)}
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
