import test from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORTED_ERPS, ERP_ADAPTERS } from './erpSync.service.js';

test('ERP Sync - all 12 target ERPs are registered in SUPPORTED_ERPS', () => {
  const targetERPs = [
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
  ];

  for (const erp of targetERPs) {
    assert.ok(SUPPORTED_ERPS.includes(erp), `Missing ERP in SUPPORTED_ERPS: ${erp}`);
    assert.ok(ERP_ADAPTERS[erp], `Missing adapter for: ${erp}`);
  }
});

test('ERP Sync - Customer mapping produces expected schema across all adapters', () => {
  const testContact = {
    id: 'cnt_123',
    name: 'Acme Traders',
    phoneNumber: '+919876543210',
    email: 'acme@example.com',
    company: 'Acme Corp',
  };

  // SAP S/4HANA
  const s4 = ERP_ADAPTERS['sap-s4hana'].mapCustomer(testContact);
  assert.equal(s4.FirstName, 'Acme');
  assert.equal(s4.LastName, 'Traders');
  assert.equal(s4.BusinessPartnerCategory, '1');

  // SAP Business One
  const b1 = ERP_ADAPTERS['sap-business-one'].mapCustomer(testContact);
  assert.equal(b1.CardName, 'Acme Traders');
  assert.equal(b1.CardType, 'cCustomer');
  assert.equal(b1.Phone1, '+919876543210');

  // NetSuite
  const ns = ERP_ADAPTERS.netsuite.mapCustomer(testContact);
  assert.equal(ns.firstName, 'Acme');
  assert.equal(ns.companyName, 'Acme Corp');

  // Oracle Fusion
  const fusion = ERP_ADAPTERS['oracle-fusion-erp'].mapCustomer(testContact);
  assert.equal(fusion.PartyName, 'Acme Traders');
  assert.equal(fusion.PrimaryPhoneNumber, '+919876543210');

  // Dynamics 365 BC
  const bc = ERP_ADAPTERS['dynamics-365-bc'].mapCustomer(testContact);
  assert.equal(bc.displayName, 'Acme Traders');
  assert.equal(bc.phoneNumber, '+919876543210');

  // Odoo
  const odoo = ERP_ADAPTERS.odoo.mapCustomer(testContact);
  assert.equal(odoo.name, 'Acme Traders');
  assert.equal(odoo.customer_rank, 1);

  // ERPNext
  const erpnext = ERP_ADAPTERS.erpnext.mapCustomer(testContact);
  assert.equal(erpnext.customer_name, 'Acme Traders');
  assert.equal(erpnext.mobile_no, '+919876543210');

  // TallyPrime
  const tally = ERP_ADAPTERS.tallyprime.mapCustomer(testContact);
  assert.ok(typeof tally === 'string');
  assert.ok(tally.includes('<LEDGER NAME="Acme Traders"'));
  assert.ok(tally.includes('<PARENT>Sundry Debtors</PARENT>'));

  // Zoho Inventory
  const zi = ERP_ADAPTERS['zoho-inventory'].mapCustomer(testContact);
  assert.equal(zi.contact_name, 'Acme Traders');
  assert.equal(zi.contact_type, 'customer');

  // Marg ERP
  const marg = ERP_ADAPTERS['marg-erp'].mapCustomer(testContact);
  assert.equal(marg.party_name, 'Acme Traders');
  assert.equal(marg.party_type, 'Retailer');

  // Zoho Books
  const zb = ERP_ADAPTERS['zoho-books'].mapCustomer(testContact);
  assert.equal(zb.contact_name, 'Acme Traders');
  assert.equal(zb.phone, '+919876543210');

  // QuickBooks
  const qb = ERP_ADAPTERS.quickbooks.mapCustomer(testContact);
  assert.equal(qb.DisplayName, 'Acme Traders');
  assert.equal(qb.PrimaryPhone.FreeFormNumber, '+919876543210');
});

test('ERP Sync - Invoice/Order mapping produces valid structure across all adapters', () => {
  const testOrder = {
    customerId: 'cust_001',
    customerName: 'Acme Traders',
    items: [
      { sku: 'ITEM-01', name: 'Widget A', quantity: 2, price: 500 },
      { sku: 'ITEM-02', name: 'Widget B', quantity: 1, price: 1000 },
    ],
  };

  for (const erp of SUPPORTED_ERPS) {
    const adapter = ERP_ADAPTERS[erp];
    assert.ok(typeof adapter.mapInvoice === 'function', `Missing mapInvoice in: ${erp}`);
    const invoice = adapter.mapInvoice(testOrder);
    assert.ok(invoice, `mapInvoice returned empty in: ${erp}`);
  }
});

test('ERP Sync - Mock/offline customer sync returns success with externalId', async () => {
  const testContact = {
    name: 'Global Exports',
    phoneNumber: '+919123456789',
    email: 'global@exports.test',
  };

  for (const erp of SUPPORTED_ERPS) {
    const adapter = ERP_ADAPTERS[erp];
    const res = await adapter.syncCustomer({}, {}, testContact);
    assert.equal(res.success, true);
    assert.ok(res.externalId, `Missing externalId for: ${erp}`);
  }
});
