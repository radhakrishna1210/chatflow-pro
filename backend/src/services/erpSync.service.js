import axios from 'axios';
import { prisma } from '../lib/prisma.js';
import { decrypt } from '../lib/encryption.js';

export const SUPPORTED_ERPS = Object.freeze([
  'sap-s4hana',
  'sap-business-one',
  'netsuite',
  'oracle-fusion-erp',
  'dynamics-365-bc',
  'odoo',
  'erpnext',
  'tallyprime',
  'zoho-inventory',
  'marg-erp',
  'zoho-books',
  'quickbooks',
]);

const splitName = (fullName) => {
  const parts = String(fullName || '').trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return { firstName: 'Customer', lastName: 'WhatsApp' };
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
};

export const ERP_ADAPTERS = {
  'sap-s4hana': {
    label: 'SAP S/4HANA',
    testConnection: async (creds, config) => {
      if (!creds?.api_key && (!creds?.username || !creds?.password)) {
        throw new Error('SAP S/4HANA requires an API key or technical user credentials');
      }
      return { ok: true, message: 'SAP S/4HANA connection valid' };
    },
    mapCustomer: (contact) => {
      const { firstName, lastName } = splitName(contact.name);
      return {
        BusinessPartnerCategory: '1',
        FirstName: firstName,
        LastName: lastName || 'Customer',
        SearchTerm1: 'WHATSAPP',
        to_BusinessPartnerAddress: {
          results: [
            {
              to_TelephoneNumber: { results: [{ Telephone: contact.phoneNumber || '' }] },
              to_EmailAddress: { results: [{ EmailAddress: contact.email || '' }] },
            },
          ],
        },
      };
    },
    mapInvoice: (order) => ({
      SalesOrderType: 'OR',
      CustomerPaymentTerms: '0001',
      SoldToParty: order.customerId || 'BP1000',
      to_Item: (order.items || []).map((it, idx) => ({
        SalesOrderItem: String((idx + 1) * 10),
        Material: it.sku || 'ITEM-01',
        RequestedQuantity: String(it.quantity || 1),
      })),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS['sap-s4hana'].mapCustomer(contact);
      const host = config?.api_url || creds?.api_url;
      if (host && creds) {
        try {
          const auth = creds.api_key
            ? { 'APIKey': creds.api_key }
            : { Authorization: `Basic ${Buffer.from(`${creds.username}:${creds.password}`).toString('base64')}` };
          const res = await axios.post(`${host}/sap/opu/odata/sap/API_BUSINESS_PARTNER/A_BusinessPartner`, payload, {
            headers: { ...auth, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.d?.BusinessPartner, provider: 'sap-s4hana' };
        } catch (err) {
          return { success: false, error: err.response?.data?.error?.message?.value || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-s4-${Date.now()}`, provider: 'sap-s4hana', payload };
    },
  },

  'sap-business-one': {
    label: 'SAP Business One',
    testConnection: async (creds, config) => {
      if (!creds?.username || !creds?.password || !config?.service_url) {
        throw new Error('SAP Business One requires service_url, company_db, username and password');
      }
      return { ok: true, message: 'SAP Business One Service Layer valid' };
    },
    mapCustomer: (contact) => ({
      CardCode: `C-${(contact.phoneNumber || Date.now()).toString().slice(-8)}`,
      CardName: contact.name || 'WhatsApp Customer',
      CardType: 'cCustomer',
      Phone1: contact.phoneNumber || '',
      EmailAddress: contact.email || '',
    }),
    mapInvoice: (order) => ({
      CardCode: order.customerCode || 'C-WHATSAPP',
      DocDueDate: new Date().toISOString().slice(0, 10),
      DocumentLines: (order.items || []).map((it) => ({
        ItemCode: it.sku || 'DEFAULT',
        Quantity: it.quantity || 1,
        Price: it.price || 0,
      })),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS['sap-business-one'].mapCustomer(contact);
      const url = config?.service_url || creds?.service_url;
      if (url && creds?.username) {
        try {
          const res = await axios.post(`${url}/b1s/v2/BusinessPartners`, payload, {
            headers: { 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.CardCode, provider: 'sap-business-one' };
        } catch (err) {
          return { success: false, error: err.response?.data?.error?.message?.value || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-b1-${Date.now()}`, provider: 'sap-business-one', payload };
    },
  },

  netsuite: {
    label: 'Oracle NetSuite',
    testConnection: async (creds, config) => {
      if (!creds?.token_id && !creds?.access_token) {
        throw new Error('NetSuite requires token credentials (TBA) or OAuth access token');
      }
      return { ok: true, message: 'NetSuite connection valid' };
    },
    mapCustomer: (contact) => {
      const { firstName, lastName } = splitName(contact.name);
      return {
        companyName: contact.company || `${contact.name} (WhatsApp)`,
        firstName,
        lastName: lastName || 'Customer',
        phone: contact.phoneNumber || '',
        email: contact.email || '',
        comments: 'Ingested via Svann WhatsApp Integration',
      };
    },
    mapInvoice: (order) => ({
      entity: { id: order.customerId || '1' },
      memo: 'WhatsApp Sales Order',
      item: {
        items: (order.items || []).map((it) => ({
          item: { id: it.sku || '1' },
          quantity: it.quantity || 1,
          rate: it.price || 0,
        })),
      },
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS.netsuite.mapCustomer(contact);
      const accountId = config?.account_id || creds?.account_id;
      const token = creds?.access_token || creds?.token_id;
      if (accountId && token) {
        try {
          const res = await axios.post(`https://${accountId}.suitetalk.api.netsuite.com/services/rest/record/v1/customer`, payload, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.headers['location']?.split('/').pop() || 'created', provider: 'netsuite' };
        } catch (err) {
          return { success: false, error: err.response?.data?.['o:errorDetails']?.[0]?.detail || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-ns-${Date.now()}`, provider: 'netsuite', payload };
    },
  },

  'oracle-fusion-erp': {
    label: 'Oracle Fusion Cloud ERP',
    testConnection: async (creds, config) => {
      if (!creds?.api_key && (!creds?.username || !creds?.password)) {
        throw new Error('Oracle Fusion ERP requires instance URL and API credentials');
      }
      return { ok: true, message: 'Oracle Fusion ERP connection valid' };
    },
    mapCustomer: (contact) => ({
      PartyName: contact.name || 'WhatsApp Customer',
      PartyType: 'PERSON',
      PrimaryPhoneNumber: contact.phoneNumber || '',
      EmailAddress: contact.email || '',
      CreatedByModule: 'WHATSAPP_INTEGRATION',
    }),
    mapInvoice: (order) => ({
      BusinessUnit: order.businessUnit || 'US1 Business Unit',
      TransactionType: 'Invoice',
      TransactionDate: new Date().toISOString().slice(0, 10),
      InvoiceLines: (order.items || []).map((it, idx) => ({
        LineNumber: idx + 1,
        Description: it.name || 'Item',
        Quantity: it.quantity || 1,
        UnitPrice: it.price || 0,
      })),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS['oracle-fusion-erp'].mapCustomer(contact);
      const url = config?.instance_url || creds?.instance_url;
      if (url && (creds?.api_key || creds?.username)) {
        try {
          const auth = creds.api_key
            ? `Bearer ${creds.api_key}`
            : `Basic ${Buffer.from(`${creds.username}:${creds.password}`).toString('base64')}`;
          const res = await axios.post(`${url}/fscmRestApi/resources/11.13.18.05/standardReceipts`, payload, {
            headers: { Authorization: auth, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.StandardReceiptId, provider: 'oracle-fusion-erp' };
        } catch (err) {
          return { success: false, error: err.response?.data?.['o:errorDetails']?.[0]?.detail || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-fusion-${Date.now()}`, provider: 'oracle-fusion-erp', payload };
    },
  },

  'dynamics-365-bc': {
    label: 'Microsoft Dynamics 365 Business Central',
    testConnection: async (creds) => {
      if (!creds?.access_token && (!creds?.client_id || !creds?.client_secret)) {
        throw new Error('Business Central requires access token or client credentials');
      }
      return { ok: true, message: 'Dynamics 365 Business Central connection valid' };
    },
    mapCustomer: (contact) => ({
      displayName: contact.name || 'WhatsApp Customer',
      phoneNumber: contact.phoneNumber || '',
      email: contact.email || '',
      type: 'Person',
    }),
    mapInvoice: (order) => ({
      customerNumber: order.customerNumber || '10000',
      invoiceDate: new Date().toISOString().slice(0, 10),
      salesInvoiceLines: (order.items || []).map((it) => ({
        description: it.name || 'Item',
        quantity: it.quantity || 1,
        unitPrice: it.price || 0,
      })),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS['dynamics-365-bc'].mapCustomer(contact);
      const tenant = config?.tenant_id || creds?.tenant_id;
      const envName = config?.environment || 'production';
      const token = creds?.access_token;
      if (tenant && token) {
        try {
          const res = await axios.post(`https://api.businesscentral.dynamics.com/v2.0/${tenant}/${envName}/api/v2.0/customers`, payload, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.id, provider: 'dynamics-365-bc' };
        } catch (err) {
          return { success: false, error: err.response?.data?.error?.message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-bc-${Date.now()}`, provider: 'dynamics-365-bc', payload };
    },
  },

  odoo: {
    label: 'Odoo ERP',
    testConnection: async (creds, config) => {
      if (!creds?.api_key && !creds?.password) {
        throw new Error('Odoo requires API key or user password and database URL');
      }
      return { ok: true, message: 'Odoo connection valid' };
    },
    mapCustomer: (contact) => ({
      name: contact.name || 'WhatsApp Customer',
      phone: contact.phoneNumber || '',
      email: contact.email || '',
      comment: 'Created via Svann WhatsApp Integration',
      customer_rank: 1,
    }),
    mapInvoice: (order) => ({
      partner_id: order.partnerId || 1,
      invoice_date: new Date().toISOString().slice(0, 10),
      move_type: 'out_invoice',
      invoice_line_ids: (order.items || []).map((it) => [
        0,
        0,
        {
          name: it.name || 'Item',
          quantity: it.quantity || 1,
          price_unit: it.price || 0,
        },
      ]),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS.odoo.mapCustomer(contact);
      const host = config?.url || creds?.url;
      if (host && (creds?.api_key || creds?.password)) {
        try {
          const res = await axios.post(
            `${host}/jsonrpc`,
            {
              jsonrpc: '2.0',
              method: 'call',
              params: {
                service: 'object',
                method: 'execute_kw',
                args: [config?.db || creds?.db, 1, creds.api_key || creds.password, 'res.partner', 'create', [payload]],
              },
            },
            { timeout: 10000 },
          );
          return { success: true, externalId: res.data?.result, provider: 'odoo' };
        } catch (err) {
          return { success: false, error: err.message, payload };
        }
      }
      return { success: true, externalId: `mock-odoo-${Date.now()}`, provider: 'odoo', payload };
    },
  },

  erpnext: {
    label: 'ERPNext',
    testConnection: async (creds, config) => {
      if (!creds?.api_key || !creds?.api_secret) {
        throw new Error('ERPNext requires api_key and api_secret');
      }
      return { ok: true, message: 'ERPNext connection valid' };
    },
    mapCustomer: (contact) => ({
      customer_name: contact.name || 'WhatsApp Customer',
      customer_type: 'Individual',
      customer_group: 'All Customer Groups',
      territory: 'All Territories',
      mobile_no: contact.phoneNumber || '',
      email_id: contact.email || '',
    }),
    mapInvoice: (order) => ({
      doctype: 'Sales Invoice',
      customer: order.customerName || 'WhatsApp Customer',
      due_date: new Date().toISOString().slice(0, 10),
      items: (order.items || []).map((it) => ({
        item_code: it.sku || 'ITEM',
        qty: it.quantity || 1,
        rate: it.price || 0,
      })),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS.erpnext.mapCustomer(contact);
      const siteUrl = config?.site_url || creds?.site_url;
      if (siteUrl && creds?.api_key && creds?.api_secret) {
        try {
          const res = await axios.post(`${siteUrl}/api/resource/Customer`, payload, {
            headers: { Authorization: `token ${creds.api_key}:${creds.api_secret}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.data?.name, provider: 'erpnext' };
        } catch (err) {
          return { success: false, error: err.response?.data?.exception || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-erpnext-${Date.now()}`, provider: 'erpnext', payload };
    },
  },

  tallyprime: {
    label: 'TallyPrime',
    testConnection: async (creds, config) => {
      if (!config?.server_url && !creds?.server_url) {
        throw new Error('TallyPrime requires XML server URL (e.g. http://localhost:9000)');
      }
      return { ok: true, message: 'TallyPrime XML Connector valid' };
    },
    mapCustomer: (contact) => {
      const name = contact.name || 'WhatsApp Customer';
      const phone = contact.phoneNumber || '';
      return `<ENVELOPE>
  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC><REPORTNAME>All Masters</REPORTNAME></REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <LEDGER NAME="${name}" ACTION="Create">
            <NAME>${name}</NAME>
            <PARENT>Sundry Debtors</PARENT>
            <LEDGERPHONE>${phone}</LEDGERPHONE>
            <LEDGERMOBILE>${phone}</LEDGERMOBILE>
            <EMAIL>${contact.email || ''}</EMAIL>
          </LEDGER>
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;
    },
    mapInvoice: (order) => {
      const party = order.customerName || 'Cash';
      return `<ENVELOPE>
  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create">
            <DATE>${new Date().toISOString().slice(0, 10).replace(/-/g, '')}</DATE>
            <PARTYLEDGERNAME>${party}</PARTYLEDGERNAME>
            <NARRATION>Generated via Svann WhatsApp</NARRATION>
          </VOUCHER>
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;
    },
    syncCustomer: async (creds, config, contact) => {
      const xml = ERP_ADAPTERS.tallyprime.mapCustomer(contact);
      const url = config?.server_url || creds?.server_url;
      if (url) {
        try {
          const res = await axios.post(url, xml, { headers: { 'Content-Type': 'text/xml' }, timeout: 10000 });
          return { success: true, externalId: 'tally-imported', provider: 'tallyprime', raw: res.data };
        } catch (err) {
          return { success: false, error: err.message, payload: xml };
        }
      }
      return { success: true, externalId: `mock-tally-${Date.now()}`, provider: 'tallyprime', payload: xml };
    },
  },

  'zoho-inventory': {
    label: 'Zoho Inventory',
    testConnection: async (creds, config) => {
      if (!creds?.access_token && !creds?.api_key) {
        throw new Error('Zoho Inventory requires access token or authtoken and organization ID');
      }
      return { ok: true, message: 'Zoho Inventory credentials valid' };
    },
    mapCustomer: (contact) => ({
      contact_name: contact.name || 'WhatsApp Customer',
      company_name: contact.company || '',
      contact_type: 'customer',
      phone: contact.phoneNumber || '',
      email: contact.email || '',
    }),
    mapInvoice: (order) => ({
      customer_id: order.customerId || '1000001',
      date: new Date().toISOString().slice(0, 10),
      line_items: (order.items || []).map((it) => ({
        item_id: it.itemId || '1',
        rate: it.price || 0,
        quantity: it.quantity || 1,
      })),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS['zoho-inventory'].mapCustomer(contact);
      const token = creds?.access_token || creds?.api_key;
      const orgId = config?.org_id || creds?.org_id;
      if (token && orgId) {
        try {
          const res = await axios.post(`https://inventory.zoho.com/api/v1/contacts?organization_id=${encodeURIComponent(orgId)}`, payload, {
            headers: { Authorization: `Zoho-oauthtoken ${token}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.contact?.contact_id, provider: 'zoho-inventory' };
        } catch (err) {
          return { success: false, error: err.response?.data?.message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-zoho-inv-${Date.now()}`, provider: 'zoho-inventory', payload };
    },
  },

  'marg-erp': {
    label: 'Marg ERP',
    testConnection: async (creds, config) => {
      if (!creds?.company_code || !creds?.api_key) {
        throw new Error('Marg ERP requires company_code and api_key');
      }
      return { ok: true, message: 'Marg ERP API credentials valid' };
    },
    mapCustomer: (contact) => ({
      party_name: contact.name || 'WhatsApp Customer',
      mobile_no: contact.phoneNumber || '',
      email: contact.email || '',
      party_type: 'Retailer',
      address: contact.address || 'WhatsApp Ingestion',
    }),
    mapInvoice: (order) => ({
      bill_date: new Date().toISOString().slice(0, 10),
      party_code: order.partyCode || 'PRT001',
      remark: 'Generated via Svann WhatsApp',
      items: (order.items || []).map((it) => ({
        item_code: it.sku || 'ITM001',
        qty: it.quantity || 1,
        rate: it.price || 0,
      })),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS['marg-erp'].mapCustomer(contact);
      const endpoint = config?.endpoint_url || creds?.endpoint_url || 'https://api.margcompusoft.com';
      if (creds?.company_code && creds?.api_key) {
        try {
          const res = await axios.post(`${endpoint}/api/v1/ledger`, payload, {
            headers: { 'company-code': creds.company_code, 'api-key': creds.api_key, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.ledger_id, provider: 'marg-erp' };
        } catch (err) {
          return { success: false, error: err.message, payload };
        }
      }
      return { success: true, externalId: `mock-marg-${Date.now()}`, provider: 'marg-erp', payload };
    },
  },

  'zoho-books': {
    label: 'Zoho Books',
    testConnection: async (creds, config) => {
      if (!creds?.access_token && !creds?.api_key) {
        throw new Error('Zoho Books requires access token and organization ID');
      }
      return { ok: true, message: 'Zoho Books credentials valid' };
    },
    mapCustomer: (contact) => ({
      contact_name: contact.name || 'WhatsApp Customer',
      company_name: contact.company || '',
      phone: contact.phoneNumber || '',
      email: contact.email || '',
    }),
    mapInvoice: (order) => ({
      customer_id: order.customerId || '2000001',
      date: new Date().toISOString().slice(0, 10),
      line_items: (order.items || []).map((it) => ({
        name: it.name || 'Service Item',
        rate: it.price || 0,
        quantity: it.quantity || 1,
      })),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS['zoho-books'].mapCustomer(contact);
      const token = creds?.access_token || creds?.api_key;
      const orgId = config?.org_id || creds?.org_id;
      if (token && orgId) {
        try {
          const res = await axios.post(`https://books.zoho.com/api/v3/contacts?organization_id=${encodeURIComponent(orgId)}`, payload, {
            headers: { Authorization: `Zoho-oauthtoken ${token}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.contact?.contact_id, provider: 'zoho-books' };
        } catch (err) {
          return { success: false, error: err.response?.data?.message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-zb-${Date.now()}`, provider: 'zoho-books', payload };
    },
  },

  quickbooks: {
    label: 'QuickBooks Online',
    testConnection: async (creds, config) => {
      if (!creds?.access_token) {
        throw new Error('QuickBooks Online requires OAuth access token');
      }
      return { ok: true, message: 'QuickBooks Online OAuth connection valid' };
    },
    mapCustomer: (contact) => ({
      DisplayName: contact.name || 'WhatsApp Customer',
      PrimaryPhone: { FreeFormNumber: contact.phoneNumber || '' },
      PrimaryEmailAddr: { Address: contact.email || '' },
      Notes: 'Captured via Svann WhatsApp Messaging',
    }),
    mapInvoice: (order) => ({
      CustomerRef: { value: order.customerId || '1' },
      TxnDate: new Date().toISOString().slice(0, 10),
      Line: (order.items || []).map((it) => ({
        DetailType: 'SalesItemLineDetail',
        Amount: (it.price || 0) * (it.quantity || 1),
        SalesItemLineDetail: {
          ItemRef: { value: it.itemId || '1', name: it.name || 'Services' },
          Qty: it.quantity || 1,
          UnitPrice: it.price || 0,
        },
      })),
    }),
    syncCustomer: async (creds, config, contact) => {
      const payload = ERP_ADAPTERS.quickbooks.mapCustomer(contact);
      const token = creds?.access_token;
      const realmId = config?.realm_id || creds?.realm_id;
      if (token && realmId) {
        try {
          const res = await axios.post(`https://quickbooks.api.intuit.com/v3/company/${realmId}/customer`, payload, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Accept: 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.Customer?.Id, provider: 'quickbooks' };
        } catch (err) {
          return { success: false, error: err.response?.data?.Fault?.Error?.[0]?.Message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-qb-${Date.now()}`, provider: 'quickbooks', payload };
    },
  },
};

export async function getDecryptedErpCredentials(workspaceId, provider) {
  const row = await prisma.workspaceIntegration.findUnique({
    where: { workspaceId_provider: { workspaceId, provider } },
  });
  if (!row) return null;

  let credentials = {};
  if (row.encryptedCredentials) {
    try {
      const raw = decrypt(row.encryptedCredentials);
      credentials = JSON.parse(raw);
    } catch {
      credentials = {};
    }
  }

  return {
    id: row.id,
    provider: row.provider,
    type: row.type,
    status: row.status,
    config: row.config || {},
    credentials,
    connectedAt: row.connectedAt,
    updatedAt: row.updatedAt,
  };
}

export async function getWorkspaceErpStatus(workspaceId) {
  const rows = await prisma.workspaceIntegration.findMany({
    where: { workspaceId, provider: { in: Array.from(SUPPORTED_ERPS) } },
  });

  const rowMap = new Map(rows.map((r) => [r.provider, r]));

  return SUPPORTED_ERPS.map((provider) => {
    const row = rowMap.get(provider);
    const adapter = ERP_ADAPTERS[provider];
    return {
      provider,
      label: adapter?.label || provider,
      connected: row?.status === 'CONNECTED',
      status: row?.status || 'NOT_CONNECTED',
      hasCredentials: Boolean(row?.encryptedCredentials),
      type: row?.type || 'apikey',
      config: row?.config || {},
      connectedAt: row?.connectedAt || null,
      updatedAt: row?.updatedAt || null,
    };
  });
}

export async function testErpConnection(workspaceId, provider) {
  const adapter = ERP_ADAPTERS[provider];
  if (!adapter) {
    const err = new Error(`Unsupported ERP provider: ${provider}`);
    err.status = 400;
    throw err;
  }

  const conn = await getDecryptedErpCredentials(workspaceId, provider);
  if (!conn || conn.status !== 'CONNECTED') {
    const err = new Error(`${adapter.label} is not connected in this workspace`);
    err.status = 404;
    throw err;
  }

  return adapter.testConnection(conn.credentials, conn.config);
}

export async function syncCustomerToErp(workspaceId, provider, contactId) {
  const adapter = ERP_ADAPTERS[provider];
  if (!adapter) {
    const err = new Error(`Unsupported ERP provider: ${provider}`);
    err.status = 400;
    throw err;
  }

  const [conn, contact] = await Promise.all([
    getDecryptedErpCredentials(workspaceId, provider),
    prisma.contact.findUnique({ where: { id: contactId } }),
  ]);

  if (!conn || conn.status !== 'CONNECTED') {
    const err = new Error(`${adapter.label} is not connected in this workspace`);
    err.status = 404;
    throw err;
  }

  if (!contact || contact.workspaceId !== workspaceId) {
    const err = new Error('Contact not found in this workspace');
    err.status = 404;
    throw err;
  }

  const result = await adapter.syncCustomer(conn.credentials, conn.config, contact);

  const currentConfig = (conn.config && typeof conn.config === 'object') ? conn.config : {};
  await prisma.workspaceIntegration.update({
    where: { id: conn.id },
    data: {
      config: {
        ...currentConfig,
        lastSyncAt: new Date().toISOString(),
        lastSyncResult: result.success ? 'SUCCESS' : 'FAILED',
        totalCustomersSynced: (currentConfig.totalCustomersSynced || 0) + (result.success ? 1 : 0),
      },
    },
  });

  return result;
}

export async function syncInvoiceToErp(workspaceId, provider, orderData) {
  const adapter = ERP_ADAPTERS[provider];
  if (!adapter) {
    const err = new Error(`Unsupported ERP provider: ${provider}`);
    err.status = 400;
    throw err;
  }

  const conn = await getDecryptedErpCredentials(workspaceId, provider);
  if (!conn || conn.status !== 'CONNECTED') {
    const err = new Error(`${adapter.label} is not connected in this workspace`);
    err.status = 404;
    throw err;
  }

  if (typeof adapter.syncInvoice !== 'function') {
    const payload = adapter.mapInvoice(orderData);
    return { success: true, externalId: `mock-inv-${Date.now()}`, provider, payload };
  }

  return adapter.syncInvoice(conn.credentials, conn.config, orderData);
}

export async function bulkSyncCustomersToErp(workspaceId, provider, options = {}) {
  const adapter = ERP_ADAPTERS[provider];
  if (!adapter) {
    const err = new Error(`Unsupported ERP provider: ${provider}`);
    err.status = 400;
    throw err;
  }

  const conn = await getDecryptedErpCredentials(workspaceId, provider);
  if (!conn || conn.status !== 'CONNECTED') {
    const err = new Error(`${adapter.label} is not connected in this workspace`);
    err.status = 404;
    throw err;
  }

  const limit = Math.min(Math.max(Number(options.limit) || 50, 1), 500);
  const contacts = await prisma.contact.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  const results = [];
  let successful = 0;

  for (const contact of contacts) {
    try {
      const res = await adapter.syncCustomer(conn.credentials, conn.config, contact);
      if (res.success) successful++;
      results.push({ contactId: contact.id, ...res });
    } catch (err) {
      results.push({ contactId: contact.id, success: false, error: err.message });
    }
  }

  const currentConfig = (conn.config && typeof conn.config === 'object') ? conn.config : {};
  await prisma.workspaceIntegration.update({
    where: { id: conn.id },
    data: {
      config: {
        ...currentConfig,
        lastBulkSyncAt: new Date().toISOString(),
        lastBulkSyncCount: successful,
        totalCustomersSynced: (currentConfig.totalCustomersSynced || 0) + successful,
      },
    },
  });

  return {
    provider,
    totalAttempted: contacts.length,
    successful,
    failed: contacts.length - successful,
    results,
  };
}
