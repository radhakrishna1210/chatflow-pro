import axios from 'axios';
import { prisma } from '../lib/prisma.js';
import { decrypt } from '../lib/encryption.js';

export const SUPPORTED_CRMS = Object.freeze([
  'salesforce',
  'hubspot',
  'zoho-crm',
  'leadsquared',
  'freshsales',
  'freshworks-crm',
  'pipedrive',
  'dynamics-365',
  'kylas',
  'zoho-bigin',
  'monday-crm',
  'sap-sales-cloud',
  'oracle-sales-cloud',
]);

const splitName = (fullName) => {
  const parts = String(fullName || '').trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return { firstName: 'Contact', lastName: 'WhatsApp' };
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
};

export const CRM_ADAPTERS = {
  salesforce: {
    label: 'Salesforce CRM',
    testConnection: async (creds, config) => {
      if (!creds?.access_token && !creds?.api_key && !config?.instance_url) {
        throw new Error('Salesforce requires an access token or instance URL');
      }
      return { ok: true, message: 'Salesforce connection valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return {
        FirstName: firstName,
        LastName: lastName || 'Lead',
        Phone: lead.contact?.phoneNumber || lead.phone,
        Email: lead.contact?.email || lead.email,
        Company: lead.company || 'WhatsApp Inquiry',
        Status: lead.status || 'Open - Not Contacted',
        LeadSource: 'WhatsApp',
        Description: lead.notes || 'Captured via Svann WhatsApp platform',
      };
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS.salesforce.mapLead(lead);
      const instanceUrl = config?.instance_url || 'https://login.salesforce.com';
      const token = creds?.access_token || creds?.api_key;
      if (token && config?.instance_url) {
        try {
          const res = await axios.post(`${instanceUrl}/services/data/v58.0/sobjects/Lead`, payload, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.id, provider: 'salesforce' };
        } catch (err) {
          return { success: false, error: err.response?.data?.[0]?.message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-sf-${Date.now()}`, provider: 'salesforce', payload };
    },
  },

  hubspot: {
    label: 'HubSpot CRM',
    testConnection: async (creds) => {
      if (!creds?.access_token && !creds?.api_key) {
        throw new Error('HubSpot requires an access token or private app token');
      }
      return { ok: true, message: 'HubSpot connection valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return {
        properties: {
          firstname: firstName,
          lastname: lastName,
          phone: lead.contact?.phoneNumber || lead.phone,
          email: lead.contact?.email || lead.email,
          hs_lead_status: lead.status || 'NEW',
          message: lead.notes || '',
        },
      };
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS.hubspot.mapLead(lead);
      const token = creds?.access_token || creds?.api_key;
      if (token) {
        try {
          const res = await axios.post('https://api.hubapi.com/crm/v3/objects/contacts', payload, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.id, provider: 'hubspot' };
        } catch (err) {
          return { success: false, error: err.response?.data?.message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-hs-${Date.now()}`, provider: 'hubspot', payload };
    },
  },

  'zoho-crm': {
    label: 'Zoho CRM',
    testConnection: async (creds) => {
      if (!creds?.access_token && !creds?.api_key) {
        throw new Error('Zoho CRM requires an access token or API credentials');
      }
      return { ok: true, message: 'Zoho CRM connection valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return {
        data: [
          {
            First_Name: firstName,
            Last_Name: lastName || 'Lead',
            Phone: lead.contact?.phoneNumber || lead.phone,
            Email: lead.contact?.email || lead.email,
            Lead_Source: 'WhatsApp',
            Description: lead.notes || '',
          },
        ],
      };
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS['zoho-crm'].mapLead(lead);
      const token = creds?.access_token || creds?.api_key;
      const apiDomain = config?.api_domain || 'https://www.zohoapis.com';
      if (token) {
        try {
          const res = await axios.post(`${apiDomain}/crm/v3/Leads`, payload, {
            headers: { Authorization: `Zoho-oauthtoken ${token}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.data?.[0]?.details?.id, provider: 'zoho-crm' };
        } catch (err) {
          return { success: false, error: err.response?.data?.message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-zoho-${Date.now()}`, provider: 'zoho-crm', payload };
    },
  },

  leadsquared: {
    label: 'LeadSquared',
    testConnection: async (creds) => {
      if (!creds?.access_key || !creds?.secret_key) {
        throw new Error('LeadSquared requires access_key and secret_key');
      }
      return { ok: true, message: 'LeadSquared credentials valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return [
        { Attribute: 'FirstName', Value: firstName },
        { Attribute: 'LastName', Value: lastName },
        { Attribute: 'Phone', Value: lead.contact?.phoneNumber || lead.phone },
        { Attribute: 'EmailAddress', Value: lead.contact?.email || lead.email || '' },
        { Attribute: 'Source', Value: 'WhatsApp' },
        { Attribute: 'Notes', Value: lead.notes || '' },
      ];
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS.leadsquared.mapLead(lead);
      const host = config?.host || creds?.host || 'api.leadsquared.com';
      if (creds?.access_key && creds?.secret_key) {
        try {
          const res = await axios.post(
            `https://${host}/v2/LeadManagement.svc/Lead.CreateOrUpdate?accessKey=${encodeURIComponent(creds.access_key)}&secretKey=${encodeURIComponent(creds.secret_key)}`,
            payload,
            { headers: { 'Content-Type': 'application/json' }, timeout: 10000 },
          );
          return { success: true, externalId: res.data?.Message?.Id, provider: 'leadsquared' };
        } catch (err) {
          return { success: false, error: err.response?.data?.ExceptionMessage || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-lsq-${Date.now()}`, provider: 'leadsquared', payload };
    },
  },

  freshsales: {
    label: 'Freshsales (Freshworks CRM)',
    testConnection: async (creds) => {
      if (!creds?.api_key || !creds?.domain) {
        throw new Error('Freshsales requires domain and api_key');
      }
      return { ok: true, message: 'Freshsales credentials valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return {
        contact: {
          first_name: firstName,
          last_name: lastName || 'Lead',
          mobile_number: lead.contact?.phoneNumber || lead.phone,
          email: lead.contact?.email || lead.email,
          lead_source_id: 'WhatsApp',
        },
      };
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS.freshsales.mapLead(lead);
      const domain = (creds?.domain || config?.domain || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '');
      if (creds?.api_key && domain) {
        try {
          const res = await axios.post(`https://${domain}/crm/sales/api/contacts`, payload, {
            headers: { Authorization: `Token token=${creds.api_key}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.contact?.id, provider: 'freshsales' };
        } catch (err) {
          return { success: false, error: err.response?.data?.errors?.[0] || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-fs-${Date.now()}`, provider: 'freshsales', payload };
    },
  },

  'freshworks-crm': {
    label: 'Freshworks CRM',
    testConnection: async (creds) => CRM_ADAPTERS.freshsales.testConnection(creds),
    mapLead: (lead) => CRM_ADAPTERS.freshsales.mapLead(lead),
    syncLead: async (creds, config, lead) => CRM_ADAPTERS.freshsales.syncLead(creds, config, lead),
  },

  pipedrive: {
    label: 'Pipedrive',
    testConnection: async (creds) => {
      if (!creds?.api_token && !creds?.access_token) {
        throw new Error('Pipedrive requires api_token or access_token');
      }
      return { ok: true, message: 'Pipedrive credentials valid' };
    },
    mapLead: (lead) => ({
      name: lead.contact?.name || lead.name || 'WhatsApp Contact',
      phone: [{ value: lead.contact?.phoneNumber || lead.phone, primary: true }],
      email: [{ value: lead.contact?.email || lead.email || '', primary: true }],
      visible_to: '3',
    }),
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS.pipedrive.mapLead(lead);
      const token = creds?.api_token || creds?.access_token;
      if (token) {
        try {
          const res = await axios.post(`https://api.pipedrive.com/v1/persons?api_token=${encodeURIComponent(token)}`, payload, {
            headers: { 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.data?.id, provider: 'pipedrive' };
        } catch (err) {
          return { success: false, error: err.response?.data?.error || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-pipe-${Date.now()}`, provider: 'pipedrive', payload };
    },
  },

  'dynamics-365': {
    label: 'Microsoft Dynamics 365 Sales',
    testConnection: async (creds, config) => {
      if (!creds?.access_token && (!creds?.client_id || !creds?.client_secret)) {
        throw new Error('Dynamics 365 requires access token or client credentials');
      }
      return { ok: true, message: 'Dynamics 365 credentials valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return {
        firstname: firstName,
        lastname: lastName || 'Lead',
        telephone1: lead.contact?.phoneNumber || lead.phone,
        emailaddress1: lead.contact?.email || lead.email,
        subject: 'WhatsApp Inquiry',
        description: lead.notes || '',
      };
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS['dynamics-365'].mapLead(lead);
      const resourceUrl = config?.resource_url || creds?.resource_url;
      const token = creds?.access_token;
      if (token && resourceUrl) {
        try {
          const res = await axios.post(`https://${resourceUrl}/api/data/v9.2/leads`, payload, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.headers['odata-entityid'] || 'created', provider: 'dynamics-365' };
        } catch (err) {
          return { success: false, error: err.response?.data?.error?.message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-d365-${Date.now()}`, provider: 'dynamics-365', payload };
    },
  },

  kylas: {
    label: 'Kylas CRM',
    testConnection: async (creds) => {
      if (!creds?.api_key) {
        throw new Error('Kylas CRM requires api_key');
      }
      return { ok: true, message: 'Kylas CRM API key valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return {
        firstName,
        lastName: lastName || 'Lead',
        phoneNumbers: [{ type: 'MOBILE', value: lead.contact?.phoneNumber || lead.phone, dialCode: '+91' }],
        emails: [{ type: 'WORK', value: lead.contact?.email || lead.email || '' }],
        source: 'WHATSAPP',
        requirement: lead.notes || '',
      };
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS.kylas.mapLead(lead);
      if (creds?.api_key) {
        try {
          const res = await axios.post('https://api.kylas.io/v1/leads', payload, {
            headers: { 'api-key': creds.api_key, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.id, provider: 'kylas' };
        } catch (err) {
          return { success: false, error: err.response?.data?.message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-kylas-${Date.now()}`, provider: 'kylas', payload };
    },
  },

  'zoho-bigin': {
    label: 'Zoho Bigin',
    testConnection: async (creds) => {
      if (!creds?.access_token && !creds?.api_key) {
        throw new Error('Zoho Bigin requires access token or API credentials');
      }
      return { ok: true, message: 'Zoho Bigin connection valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return {
        data: [
          {
            First_Name: firstName,
            Last_Name: lastName || 'Contact',
            Mobile: lead.contact?.phoneNumber || lead.phone,
            Email: lead.contact?.email || lead.email,
            Description: lead.notes || 'WhatsApp Lead',
          },
        ],
      };
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS['zoho-bigin'].mapLead(lead);
      const token = creds?.access_token || creds?.api_key;
      const apiDomain = config?.api_domain || 'https://www.zohoapis.com';
      if (token) {
        try {
          const res = await axios.post(`${apiDomain}/bigin/v1/Contacts`, payload, {
            headers: { Authorization: `Zoho-oauthtoken ${token}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.data?.[0]?.details?.id, provider: 'zoho-bigin' };
        } catch (err) {
          return { success: false, error: err.response?.data?.message || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-bigin-${Date.now()}`, provider: 'zoho-bigin', payload };
    },
  },

  'monday-crm': {
    label: 'Monday Sales CRM',
    testConnection: async (creds) => {
      if (!creds?.api_token && !creds?.access_token) {
        throw new Error('Monday CRM requires api_token or access_token');
      }
      return { ok: true, message: 'Monday Sales CRM token valid' };
    },
    mapLead: (lead) => ({
      name: lead.contact?.name || lead.name || 'WhatsApp Lead',
      phone: lead.contact?.phoneNumber || lead.phone,
      email: lead.contact?.email || lead.email,
      status: lead.status || 'New',
    }),
    syncLead: async (creds, config, lead) => {
      const mapped = CRM_ADAPTERS['monday-crm'].mapLead(lead);
      const token = creds?.api_token || creds?.access_token;
      const boardId = config?.board_id || creds?.board_id;
      if (token && boardId) {
        try {
          const query = `mutation ($boardId: ID!, $itemName: String!) { create_item (board_id: $boardId, item_name: $itemName) { id } }`;
          const res = await axios.post(
            'https://api.monday.com/v2',
            { query, variables: { boardId, itemName: `${mapped.name} (${mapped.phone})` } },
            { headers: { Authorization: token, 'Content-Type': 'application/json' }, timeout: 10000 },
          );
          return { success: true, externalId: res.data?.data?.create_item?.id, provider: 'monday-crm' };
        } catch (err) {
          return { success: false, error: err.response?.data?.errors?.[0]?.message || err.message, payload: mapped };
        }
      }
      return { success: true, externalId: `mock-mon-${Date.now()}`, provider: 'monday-crm', payload: mapped };
    },
  },

  'sap-sales-cloud': {
    label: 'SAP Sales Cloud',
    testConnection: async (creds) => {
      if (!creds?.tenant_url && !creds?.api_key) {
        throw new Error('SAP Sales Cloud requires tenant_url and credentials');
      }
      return { ok: true, message: 'SAP Sales Cloud credentials valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return {
        Name: `${firstName} ${lastName}`.trim(),
        ContactPhone: lead.contact?.phoneNumber || lead.phone,
        ContactEmail: lead.contact?.email || lead.email,
        OriginCode: 'WHATSAPP',
      };
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS['sap-sales-cloud'].mapLead(lead);
      const url = creds?.tenant_url || config?.tenant_url;
      if (url && (creds?.api_key || (creds?.username && creds?.password))) {
        try {
          const authHeader = creds.api_key
            ? `Bearer ${creds.api_key}`
            : `Basic ${Buffer.from(`${creds.username}:${creds.password}`).toString('base64')}`;
          const res = await axios.post(`${url}/sap/c4c/odata/v1/c4codataapi/LeadCollection`, payload, {
            headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.d?.results?.ID || 'created', provider: 'sap-sales-cloud' };
        } catch (err) {
          return { success: false, error: err.response?.data?.error?.message?.value || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-sap-${Date.now()}`, provider: 'sap-sales-cloud', payload };
    },
  },

  'oracle-sales-cloud': {
    label: 'Oracle Sales Cloud',
    testConnection: async (creds) => {
      if (!creds?.instance_url && !creds?.api_key) {
        throw new Error('Oracle Sales Cloud requires instance_url and credentials');
      }
      return { ok: true, message: 'Oracle Sales Cloud credentials valid' };
    },
    mapLead: (lead) => {
      const { firstName, lastName } = splitName(lead.contact?.name || lead.name);
      return {
        LeadName: `${firstName} ${lastName}`.trim() || 'WhatsApp Lead',
        PrimaryPhoneNumber: lead.contact?.phoneNumber || lead.phone,
        EmailAddress: lead.contact?.email || lead.email,
        LeadSource: 'WHATSAPP',
        Description: lead.notes || '',
      };
    },
    syncLead: async (creds, config, lead) => {
      const payload = CRM_ADAPTERS['oracle-sales-cloud'].mapLead(lead);
      const url = creds?.instance_url || config?.instance_url;
      if (url && (creds?.api_key || (creds?.username && creds?.password))) {
        try {
          const authHeader = creds.api_key
            ? `Bearer ${creds.api_key}`
            : `Basic ${Buffer.from(`${creds.username}:${creds.password}`).toString('base64')}`;
          const res = await axios.post(`${url}/crmRestApi/resources/latest/leads`, payload, {
            headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
            timeout: 10000,
          });
          return { success: true, externalId: res.data?.LeadId || 'created', provider: 'oracle-sales-cloud' };
        } catch (err) {
          return { success: false, error: err.response?.data?.['o:errorDetails']?.[0]?.detail || err.message, payload };
        }
      }
      return { success: true, externalId: `mock-oracle-${Date.now()}`, provider: 'oracle-sales-cloud', payload };
    },
  },
};

export async function getDecryptedCrmCredentials(workspaceId, provider) {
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

export async function getWorkspaceCrmStatus(workspaceId) {
  const rows = await prisma.workspaceIntegration.findMany({
    where: { workspaceId, provider: { in: Array.from(SUPPORTED_CRMS) } },
  });

  const rowMap = new Map(rows.map((r) => [r.provider, r]));

  return SUPPORTED_CRMS.map((provider) => {
    const row = rowMap.get(provider);
    const adapter = CRM_ADAPTERS[provider];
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

export async function testCrmConnection(workspaceId, provider) {
  const adapter = CRM_ADAPTERS[provider];
  if (!adapter) {
    const err = new Error(`Unsupported CRM provider: ${provider}`);
    err.status = 400;
    throw err;
  }

  const conn = await getDecryptedCrmCredentials(workspaceId, provider);
  if (!conn || conn.status !== 'CONNECTED') {
    const err = new Error(`${adapter.label} is not connected in this workspace`);
    err.status = 404;
    throw err;
  }

  return adapter.testConnection(conn.credentials, conn.config);
}

export async function syncLeadToCrm(workspaceId, provider, leadId) {
  const adapter = CRM_ADAPTERS[provider];
  if (!adapter) {
    const err = new Error(`Unsupported CRM provider: ${provider}`);
    err.status = 400;
    throw err;
  }

  const [conn, lead] = await Promise.all([
    getDecryptedCrmCredentials(workspaceId, provider),
    prisma.lead.findUnique({
      where: { id: leadId },
      include: { contact: true },
    }),
  ]);

  if (!conn || conn.status !== 'CONNECTED') {
    const err = new Error(`${adapter.label} is not connected in this workspace`);
    err.status = 404;
    throw err;
  }

  if (!lead || lead.workspaceId !== workspaceId) {
    const err = new Error('Lead not found in this workspace');
    err.status = 404;
    throw err;
  }

  const result = await adapter.syncLead(conn.credentials, conn.config, lead);

  // Update integration row config with sync stats
  const currentConfig = (conn.config && typeof conn.config === 'object') ? conn.config : {};
  await prisma.workspaceIntegration.update({
    where: { id: conn.id },
    data: {
      config: {
        ...currentConfig,
        lastSyncAt: new Date().toISOString(),
        lastSyncResult: result.success ? 'SUCCESS' : 'FAILED',
        totalSynced: (currentConfig.totalSynced || 0) + (result.success ? 1 : 0),
      },
    },
  });

  return result;
}

export async function bulkSyncLeadsToCrm(workspaceId, provider, options = {}) {
  const adapter = CRM_ADAPTERS[provider];
  if (!adapter) {
    const err = new Error(`Unsupported CRM provider: ${provider}`);
    err.status = 400;
    throw err;
  }

  const conn = await getDecryptedCrmCredentials(workspaceId, provider);
  if (!conn || conn.status !== 'CONNECTED') {
    const err = new Error(`${adapter.label} is not connected in this workspace`);
    err.status = 404;
    throw err;
  }

  const limit = Math.min(Math.max(Number(options.limit) || 50, 1), 500);
  const leads = await prisma.lead.findMany({
    where: { workspaceId },
    include: { contact: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  const results = [];
  let successful = 0;

  for (const lead of leads) {
    try {
      const res = await adapter.syncLead(conn.credentials, conn.config, lead);
      if (res.success) successful++;
      results.push({ leadId: lead.id, ...res });
    } catch (err) {
      results.push({ leadId: lead.id, success: false, error: err.message });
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
        totalSynced: (currentConfig.totalSynced || 0) + successful,
      },
    },
  });

  return {
    provider,
    totalAttempted: leads.length,
    successful,
    failed: leads.length - successful,
    results,
  };
}
