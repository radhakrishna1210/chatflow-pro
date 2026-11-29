import * as paymentEcommerceSyncService from '../services/paymentEcommerceSync.service.js';
import * as marketingHrmsSyncService from '../services/marketingHrmsSync.service.js';

export async function createPaymentLink(req, res, next) {
  try {
    const result = await paymentEcommerceSyncService.createPaymentLink(
      req.params.workspaceId,
      req.params.provider,
      req.body || {},
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function createShipment(req, res, next) {
  try {
    const result = await paymentEcommerceSyncService.createShipment(
      req.params.workspaceId,
      req.params.provider,
      req.body || {},
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function testMarketing(req, res, next) {
  try {
    const result = await marketingHrmsSyncService.testMarketingConnection(
      req.params.workspaceId,
      req.params.provider,
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function testHrms(req, res, next) {
  try {
    const result = await marketingHrmsSyncService.testHrmsConnection(
      req.params.workspaceId,
      req.params.provider,
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}
