import * as erpSyncService from '../services/erpSync.service.js';

export async function getStatus(req, res, next) {
  try {
    const data = await erpSyncService.getWorkspaceErpStatus(req.params.workspaceId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function testConnection(req, res, next) {
  try {
    const result = await erpSyncService.testErpConnection(req.params.workspaceId, req.params.provider);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function syncCustomer(req, res, next) {
  try {
    const { contactId } = req.body || {};
    if (!contactId) {
      return res.status(400).json({ error: 'contactId is required' });
    }
    const result = await erpSyncService.syncCustomerToErp(req.params.workspaceId, req.params.provider, contactId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function syncInvoice(req, res, next) {
  try {
    const result = await erpSyncService.syncInvoiceToErp(req.params.workspaceId, req.params.provider, req.body || {});
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function bulkSync(req, res, next) {
  try {
    const result = await erpSyncService.bulkSyncCustomersToErp(req.params.workspaceId, req.params.provider, req.body || {});
    res.json(result);
  } catch (err) {
    next(err);
  }
}
