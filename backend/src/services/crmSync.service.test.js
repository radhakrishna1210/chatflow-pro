import test from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORTED_CRMS, CRM_ADAPTERS } from './crmSync.service.js';

test('CRM Sync - all 12 target CRMs are registered in SUPPORTED_CRMS', () => {
  const targetCRMs = [
    'salesforce',
    'hubspot',
    'zoho-crm',
    'leadsquared',
    'freshsales',
    'pipedrive',
    'dynamics-365',
    'kylas',
    'zoho-bigin',
    'monday-crm',
    'sap-sales-cloud',
    'oracle-sales-cloud',
  ];

  for (const crm of targetCRMs) {
    assert.ok(SUPPORTED_CRMS.includes(crm), `Missing CRM in SUPPORTED_CRMS: ${crm}`);
    assert.ok(CRM_ADAPTERS[crm], `Missing adapter for: ${crm}`);
  }
});

test('CRM Sync - Lead mapping produces expected shapes across all adapters', () => {
  const testLead = {
    id: 'lead_test_123',
    contact: {
      name: 'John Doe',
      phoneNumber: '+919876543210',
      email: 'john@example.com',
    },
    status: 'QUALIFIED',
    notes: 'Interested in WhatsApp bulk campaigns',
  };

  // Salesforce
  const sf = CRM_ADAPTERS.salesforce.mapLead(testLead);
  assert.equal(sf.FirstName, 'John');
  assert.equal(sf.LastName, 'Doe');
  assert.equal(sf.Phone, '+919876543210');
  assert.equal(sf.Email, 'john@example.com');
  assert.equal(sf.LeadSource, 'WhatsApp');

  // HubSpot
  const hs = CRM_ADAPTERS.hubspot.mapLead(testLead);
  assert.equal(hs.properties.firstname, 'John');
  assert.equal(hs.properties.lastname, 'Doe');
  assert.equal(hs.properties.phone, '+919876543210');

  // Zoho CRM
  const zoho = CRM_ADAPTERS['zoho-crm'].mapLead(testLead);
  assert.equal(zoho.data[0].First_Name, 'John');
  assert.equal(zoho.data[0].Last_Name, 'Doe');
  assert.equal(zoho.data[0].Lead_Source, 'WhatsApp');

  // LeadSquared
  const lsq = CRM_ADAPTERS.leadsquared.mapLead(testLead);
  assert.ok(Array.isArray(lsq));
  assert.equal(lsq.find((a) => a.Attribute === 'FirstName')?.Value, 'John');

  // Freshsales
  const fs = CRM_ADAPTERS.freshsales.mapLead(testLead);
  assert.equal(fs.contact.first_name, 'John');
  assert.equal(fs.contact.mobile_number, '+919876543210');

  // Pipedrive
  const pipe = CRM_ADAPTERS.pipedrive.mapLead(testLead);
  assert.equal(pipe.name, 'John Doe');
  assert.equal(pipe.phone[0].value, '+919876543210');

  // Dynamics 365
  const d365 = CRM_ADAPTERS['dynamics-365'].mapLead(testLead);
  assert.equal(d365.firstname, 'John');
  assert.equal(d365.telephone1, '+919876543210');

  // Kylas
  const kylas = CRM_ADAPTERS.kylas.mapLead(testLead);
  assert.equal(kylas.firstName, 'John');
  assert.equal(kylas.phoneNumbers[0].value, '+919876543210');

  // Zoho Bigin
  const bigin = CRM_ADAPTERS['zoho-bigin'].mapLead(testLead);
  assert.equal(bigin.data[0].First_Name, 'John');
  assert.equal(bigin.data[0].Mobile, '+919876543210');

  // Monday
  const monday = CRM_ADAPTERS['monday-crm'].mapLead(testLead);
  assert.equal(monday.name, 'John Doe');
  assert.equal(monday.phone, '+919876543210');

  // SAP Sales Cloud
  const sap = CRM_ADAPTERS['sap-sales-cloud'].mapLead(testLead);
  assert.equal(sap.Name, 'John Doe');
  assert.equal(sap.ContactPhone, '+919876543210');

  // Oracle Sales Cloud
  const oracle = CRM_ADAPTERS['oracle-sales-cloud'].mapLead(testLead);
  assert.equal(oracle.LeadName, 'John Doe');
  assert.equal(oracle.PrimaryPhoneNumber, '+919876543210');
});

test('CRM Sync - Mock/offline sync returns success with payload', async () => {
  const testLead = {
    name: 'Jane Smith',
    phone: '+14155552671',
    email: 'jane@example.com',
  };

  for (const crm of SUPPORTED_CRMS) {
    const adapter = CRM_ADAPTERS[crm];
    const res = await adapter.syncLead({}, {}, testLead);
    assert.equal(res.success, true);
    assert.ok(res.externalId);
  }
});
