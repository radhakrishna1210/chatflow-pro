import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUPPORTED_PAYMENT_PROVIDERS,
  SUPPORTED_ECOMMERCE_PROVIDERS,
  PAYMENT_ADAPTERS,
  ECOMMERCE_ADAPTERS,
} from './paymentEcommerceSync.service.js';

test('Payment & E-commerce - registered providers match target requirements', () => {
  const targetPayments = ['razorpay', 'stripe', 'cashfree', 'payu', 'paypal'];
  for (const p of targetPayments) {
    assert.ok(SUPPORTED_PAYMENT_PROVIDERS.includes(p), `Missing payment provider: ${p}`);
    assert.ok(PAYMENT_ADAPTERS[p], `Missing payment adapter: ${p}`);
  }

  const targetEcom = ['shopify', 'woocommerce', 'shiprocket', 'delhivery', 'amazon-seller'];
  for (const e of targetEcom) {
    assert.ok(SUPPORTED_ECOMMERCE_PROVIDERS.includes(e), `Missing ecommerce provider: ${e}`);
    assert.ok(ECOMMERCE_ADAPTERS[e], `Missing ecommerce adapter: ${e}`);
  }
});

test('Payment & E-commerce - offline link and shipment generation succeeds', async () => {
  const order = { id: 'ord_123', total: 499, phone: '+919876543210', customerName: 'Alice' };

  for (const p of SUPPORTED_PAYMENT_PROVIDERS) {
    const res = await PAYMENT_ADAPTERS[p].createPaymentLink({}, {}, order);
    assert.equal(res.success, true);
    assert.ok(res.paymentUrl, `Missing paymentUrl for ${p}`);
  }

  const sr = await ECOMMERCE_ADAPTERS.shiprocket.createShipment({}, {}, order);
  assert.equal(sr.success, true);
  assert.ok(sr.awb);

  const del = await ECOMMERCE_ADAPTERS.delhivery.createShipment({}, {}, order);
  assert.equal(del.success, true);
  assert.ok(del.waybill);
});
