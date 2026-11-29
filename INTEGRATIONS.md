# Integrations Matrix & Status

This document tracks the implementation status of external integrations across the Svann (ChatFlow Pro) platform.

---

## Status Summary

- **Total Integrations Evaluated**: 118
- **Implemented / Active**: 44 (including all 12 CRM & Sales + all 12 ERP & Business Management integrations)
- **Planned / Pending**: 74

---

## 1. CRM & Sales
- [x] Salesforce CRM *(Connected App & OAuth 2.0 integration; SObject Lead & Contact bidirectional mapping & sync)*
- [x] HubSpot CRM *(Implemented via OAuth 2.0 provider with contact/deal read/write scopes and Private App token)*
- [x] Zoho CRM *(OAuth 2.0 & API Domain integration; Leads module sync)*
- [x] LeadSquared *(Access Key, Secret Key, and Region Host integration with Lead.CreateOrUpdate API)*
- [x] Freshsales *(Freshsales Suite / Freshworks CRM domain & API key integration for contacts & leads)*
- [x] Pipedrive *(OAuth 2.0 & Personal API Token integration with Persons and Leads API)*
- [x] Microsoft Dynamics 365 Sales *(Azure AD OAuth 2.0 & Dataverse Web API lead ingestion)*
- [x] Kylas CRM *(Kylas API Key integration for real-time mobile lead capture)*
- [x] Zoho Bigin *(OAuth 2.0 & Bigin Contacts API integration)*
- [x] Monday Sales CRM *(OAuth 2.0 & Monday.com GraphQL API integration for board item creation)*
- [x] SAP Sales Cloud *(SAP C4C OData v2 LeadCollection API integration)*
- [x] Oracle Sales Cloud *(Oracle CX Sales REST API lead synchronization)*

---

## 2. ERP & Business Management
- [x] SAP S/4HANA *(OData v2/v4 API_BUSINESS_PARTNER and API_SALES_ORDER integration)*
- [x] SAP Business One *(Service Layer REST API for Business Partners and Orders)*
- [x] Oracle NetSuite *(SuiteTalk REST API & TBA Token-Based Authentication)*
- [x] Oracle Fusion Cloud ERP *(Financials & Supply Chain REST APIs for invoices and receipts)*
- [x] Microsoft Dynamics 365 Business Central *(Dataverse / Business Central Web API for customers and sales invoices)*
- [x] Odoo *(Native JSON-RPC integration for res.partner contacts and customer invoices)*
- [x] ERPNext *(Frappe REST API token integration for Customer masters and Sales Invoices)*
- [x] TallyPrime *(Tally XML Connector for Sundry Debtors ledger and sales voucher export)*
- [x] Zoho Inventory *(Zoho Inventory REST API for contacts, orders, and multi-warehouse stock)*
- [x] Marg ERP *(Marg eBusiness REST API for retailer ledgers and sale invoices)*
- [x] Zoho Books *(Zoho Books OAuth & API for contacts, invoicing, and payment receipts)*
- [x] QuickBooks *(Intuit QuickBooks Online OAuth 2.0 REST API for customers and sales receipts)*

---

## 3. Calendar & Scheduling
- [ ] Microsoft Outlook / Office 365 Calendar
- [ ] Google Calendar
- [ ] Microsoft Teams (Meeting Links)
- [ ] Zoom
- [ ] Google Meet
- [ ] Acuity Scheduling
- [x] Calendly *(Configured for meeting confirmations, reminders, and reschedule alerts)*
- [ ] Practo / Clinic Appointment Systems
- [ ] Cal.com

---

## 4. Messaging & Notifications
- [ ] MSG91 (SMS)
- [ ] SendGrid
- [ ] Resend
- [ ] Amazon SES
- [ ] Gmail API
- [ ] Microsoft Outlook Mail
- [x] Slack *(Configured via OAuth 2.0 provider with chat:write and channels:read scopes)*
- [ ] Microsoft Teams (Notifications)
- [ ] Google Chat
- [ ] Telegram
- [ ] Discord
- [ ] Gupshup
- [ ] Interakt
- [ ] WATI
- [ ] Mattermost

*(Note: Meta WhatsApp Cloud API is the primary core messaging rail of the platform.)*

---

## 5. Helpdesk & Customer Support
- [ ] Zendesk
- [x] Freshdesk *(Implemented with domain & API key for ticket creation, status changes, and notifications)*
- [ ] Intercom
- [ ] Salesforce Service Cloud
- [ ] ServiceNow
- [ ] Zoho Desk
- [ ] Gorgias
- [ ] Help Scout
- [ ] Gladly
- [ ] Kustomer
- [ ] Jira
- [ ] Linear

---

## 6. Payments & Financial Operations
- [x] Razorpay *(Full integration: checkout botflow, webhooks, subscription billing, wallet ledger)*
- [x] Stripe *(Implemented with Secret Key and Webhook Secret verification)*
- [x] Cashfree Payments *(Implemented with App ID and Secret Key)*
- [x] PayU *(Implemented with Merchant Key and Merchant Salt)*
- [ ] PayPal
- [ ] TallyPrime
- [x] Zoho Books *(Integrated for billing notifications and invoice delivery)*
- [ ] QuickBooks

*(Additional supported gateways: WhatsApp Pay native flow, Aspire, Xendit, Wafeq)*

---

## 7. E-commerce & Operations
- [x] Shopify *(Implemented via OAuth 2.0 & Admin API for sales channels and marketing recovery)*
- [x] WooCommerce *(Implemented with Site URL, Consumer Key, and Consumer Secret)*
- [ ] Shiprocket
- [ ] Delhivery
- [ ] Amazon Seller Central
- [ ] Zoho Inventory
- [ ] Odoo
- [ ] ERPNext

*(Additional supported e-commerce: Yampi)*

---

## 8. Marketing & Lead Generation
- [ ] Google Ads
- [x] Meta Lead Ads *(Implemented via Facebook OAuth provider for lead capture)*
- [ ] LinkedIn Lead Gen Forms
- [x] Mailchimp *(Configured via OAuth 2.0 provider authorization flow)*
- [ ] Brevo
- [ ] ActiveCampaign
- [ ] Klaviyo
- [ ] Typeform
- [ ] Google Forms

---

## 9. HRMS & Recruitment
- [ ] Darwinbox
- [ ] Keka
- [ ] Zoho People
- [ ] Workday
- [ ] BambooHR
- [ ] Greenhouse
- [ ] Lever
- [ ] Zoho Recruit

---

## 10. Productivity & Collaboration
- [x] Google Workspace *(Google OAuth SSO, Google Sheets audience import, and spreadsheet workflow sync)*
- [ ] Microsoft 365
- [ ] Microsoft SharePoint
- [ ] Microsoft OneDrive
- [ ] Google Drive
- [ ] Google Docs
- [ ] Notion
- [ ] Airtable
- [ ] Monday.com
- [ ] ClickUp
- [ ] Asana
- [ ] Trello
- [ ] Confluence

---

## 11. Automation & Integration Platforms
- [x] Zapier *(Direct integration via Public REST API `POST /api/v1/public/contacts` with API Key)*
- [ ] n8n
- [x] Make (Integromat) *(Direct HTTP request integration via Public REST API)*
- [ ] Pipedream
- [x] Pabbly Connect *(Direct integration via Public REST API with API Key)*
- [ ] Albato
- [ ] Workato

---

## 12. Platform & Developer Integrations
- [x] Outbound Webhooks (Signed Payloads + Retries) *(HMAC-SHA256 signatures, exponential backoff, SSRF-safe)*
- [x] Public REST API *(Mounted at `/api/v1/public/*` with scoped auth, rate limiting, messages/contacts/templates endpoints)*
- [x] API Keys & Developer Portal *(Scope selection, key rotation, revocation, playground testing)*
- [ ] MCP Server
- [ ] Customer-hosted MCP Tools
- [x] OAuth 2.0 Integration Framework *(HMAC signed state, code exchange, token encryption at rest with AES-256-CBC)*
- [x] Generic Webhook Triggers *(Inbound webhook handling, custom event tracking at `/custom/events/:key/track`)*
- [ ] Okta SSO
- [ ] Microsoft Entra ID (Azure AD)
- [x] Google Workspace SSO *(Passport.js Google OAuth 2.0 integration)*

---

## 13. Telephony & Contact Centre
- [ ] Exotel
- [x] Twilio *(Twilio SDK integration: voice controller with signature validation, number pool sync, SMS fallback)*
- [ ] Knowlarity
- [ ] Telnyx
- [ ] Vonage
- [ ] Generic SIP Trunk Integration
- [ ] Ozonetel
- [ ] Servetel
- [ ] MyOperator
- [ ] Five9
- [ ] Amazon Connect
- [ ] Aircall
- [ ] Genesys

---

## 14. Data, Storage & Analytics
- [ ] Amazon S3
- [ ] Google Cloud Storage (GCS)
- [ ] BigQuery
- [ ] Snowflake
- [ ] Google Analytics 4
- [ ] Mixpanel
- [ ] Segment
- [x] PostgreSQL *(Core relational database via Prisma ORM with connection pooling)*
- [ ] MongoDB

---

## Technical Architecture Notes

1. **Storage & Encryption**:
   - Connection records are stored in PostgreSQL table `WorkspaceIntegration`.
   - API keys and tokens are encrypted at rest using AES-256-CBC via `lib/encryption.js`.
   - Client responses never expose secret tokens or private keys.

2. **OAuth Provider Registry** (`backend/src/lib/oauthProviders.js`):
   - Supports Google, Shopify, HubSpot, Slack, Mailchimp, Salesforce, Zoho CRM, Zoho Bigin, Pipedrive, Dynamics 365, Monday Sales CRM, QuickBooks Online, Zoho Books, Zoho Inventory, Dynamics 365 Business Central, NetSuite.
   - Credentials configured via `<PROVIDER>_CLIENT_ID` and `<PROVIDER>_CLIENT_SECRET`.

3. **CRM & ERP Sync Engine & Adapters**:
   - Modular adapters for all 12 CRMs ([crmSync.service.js](file:///Users/sarthakkad/Desktop/chatflow-pro/backend/src/services/crmSync.service.js)) and all 12 ERPs ([erpSync.service.js](file:///Users/sarthakkad/Desktop/chatflow-pro/backend/src/services/erpSync.service.js)).
   - Live endpoints for testing connections and performing single / bulk data syncing:
     - `GET /api/v1/workspaces/:workspaceId/integrations/crm/status`
     - `POST /api/v1/workspaces/:workspaceId/integrations/crm/:provider/test`
     - `POST /api/v1/workspaces/:workspaceId/integrations/crm/:provider/sync`
     - `GET /api/v1/workspaces/:workspaceId/integrations/erp/status`
     - `POST /api/v1/workspaces/:workspaceId/integrations/erp/:provider/test`
     - `POST /api/v1/workspaces/:workspaceId/integrations/erp/:provider/sync`
     - `POST /api/v1/workspaces/:workspaceId/integrations/erp/:provider/sync-customer`
     - `POST /api/v1/workspaces/:workspaceId/integrations/erp/:provider/sync-invoice`

4. **Public Ingress & Egress**:
   - Inbound webhook processing: `backend/src/controllers/webhook.controller.js`.
   - Outbound webhook delivery: `backend/src/services/outgoingWebhook.service.js`.
   - Scoped Public REST API: `backend/src/routes/public.routes.js`.
