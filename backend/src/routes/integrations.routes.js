import { Router } from 'express';
import * as controller from '../controllers/integrations.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { workspaceContext } from '../middleware/workspaceContext.js';

// Workspace-scoped integration routes (mounted at /workspaces/:workspaceId/integrations).
// No blanket requireFeature() gate here — free integrations must stay usable
// on every plan, so pricing is enforced per-integration inside the
// connect/oauthStart controllers instead (see integrationCatalog.js).
const router = Router({ mergeParams: true });
router.use(authenticate, workspaceContext);

router.get('/', controller.list);
router.get('/oauth/providers', controller.oauthProviders);
router.post('/oauth/:provider/start', controller.oauthStart);
// Finishes a connection the public callback parked, for the user who started it.
router.post('/oauth/:provider/complete', controller.oauthComplete);
router.post('/:provider/test', controller.testConnection);
router.post('/:provider', controller.connect);
router.delete('/:provider', controller.disconnect);

export default router;

// Public OAuth callback router (mounted at /integrations/oauth) — the provider
// redirects the user's browser here, so it cannot carry a Bearer token; the
// signed state performs the workspace binding instead.
export const oauthCallbackRouter = Router();
oauthCallbackRouter.get('/:provider/callback', controller.oauthCallback);
