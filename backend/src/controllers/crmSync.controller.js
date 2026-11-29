import * as crmSyncService from '../services/crmSync.service.js';

export async function getStatus(req, res, next) {
  try {
    const data = await crmSyncService.getWorkspaceCrmStatus(req.params.workspaceId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function testConnection(req, res, next) {
  try {
    const result = await crmSyncService.testCrmConnection(req.params.workspaceId, req.params.provider);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function syncLead(req, res, next) {
  try {
    const { leadId } = req.body || {};
    if (!leadId) {
      return res.status(400).json({ error: 'leadId is required' });
    }
    const result = await crmSyncService.syncLeadToCrm(req.params.workspaceId, req.params.provider, leadId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function bulkSync(req, res, next) {
  try {
    const result = await crmSyncService.bulkSyncLeadsToCrm(req.params.workspaceId, req.params.provider, req.body || {});
    res.json(result);
  } catch (err) {
    next(err);
  }
}
