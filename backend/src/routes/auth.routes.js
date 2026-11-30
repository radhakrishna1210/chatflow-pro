import { Router } from 'express';
import passport from 'passport';
import { randomBytes } from 'crypto';
import * as authController from '../controllers/auth.controller.js';
import * as instagramController from '../controllers/instagram.controller.js';
import { authenticate, authenticateOptional } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { rateLimit, emailSubject } from '../middleware/rateLimit.js';
import { validate, authSchemas } from '../validators/index.js';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { signState, verifyState } from '../lib/oauthState.js';
import { generateTokens } from '../services/auth.service.js';

const router = Router();

// The WhatsApp Authentication OTP API used to be mounted here as well, at
// /api/v1/auth/otp/*, giving it two public paths. It now lives only at
// /api/v1/authentication/* (see routes/index.js), which is the path the
// dashboard and the published API docs use. The routes under /auth are
// dashboard session auth — JWT, brute-force limits, Google OAuth — whereas the
// OTP router is API-key authenticated, so it does not belong under this prefix.

// Brute-force protection on credential + token endpoints.
//
// `countFailuresOnly` is what makes the allowance a guessing budget rather
// than a usage budget: signing in correctly costs nothing, so an office sharing
// one public IP is never locked out by its own successful logins.
//
// The `subject` bucket is the account being targeted. Per-IP alone does nothing
// against a spray from many addresses — that bucket is what actually protects a
// single account, and it is deliberately tighter than the per-IP one.
const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,
  max: 20,
  keyPrefix: 'login',
  countFailuresOnly: true,
  subject: emailSubject,
  subjectMax: 10,
});

// Requesting an emailed code is expensive (it sends mail) and is not a
// credential guess, so this one counts every call.
const otpLimiter = rateLimit({
  windowMs: 15 * 60_000,
  max: 10,
  keyPrefix: 'otp',
  subject: emailSubject,
  subjectMax: 5,
});

const refreshLimiter = rateLimit({
  windowMs: 60_000,
  max: 60,
  keyPrefix: 'refresh',
});

// POST /register is deliberately gone.
//
// It created a fully usable account straight from the request body with no
// email verification at all, which made the whole OTP flow optional: anyone
// who skipped the UI and posted here got an account on an address they had
// never proved they owned. Account creation is /register/start +
// /register/verify, or Google OAuth (where Google has already verified the
// address).

// OTP-verified email signup
// Account is created only after the code is verified.
router.post(
  '/register/start',
  otpLimiter,
  validate({ body: authSchemas.signupStart }),
  authController.startSignup
);

router.post(
  '/register/verify',
  loginLimiter,
  validate({ body: authSchemas.signupVerify }),
  authController.verifySignup
);

router.post(
  '/register/resend',
  otpLimiter,
  validate({ body: authSchemas.signupResend }),
  authController.resendSignupOtp
);

// OTP-verified password reset
// Same shape as signup: a code is emailed, the new password only takes
// effect once it's verified.
router.post(
  '/forgot-password',
  otpLimiter,
  validate({ body: authSchemas.forgotPassword }),
  authController.forgotPassword
);

router.post(
  '/reset-password',
  loginLimiter,
  validate({ body: authSchemas.resetPassword }),
  authController.resetPassword
);

router.post(
  '/login',
  loginLimiter,
  validate({ body: authSchemas.login }),
  authController.login
);

router.post(
  '/refresh',
  refreshLimiter,
  validate({ body: authSchemas.refresh }),
  authController.refresh
);

// `authenticateOptional` so a sign-out still works with an already-expired
// token (the user just wants the session gone), while a live token is
// identified so its jti can be revoked.
router.post(
  '/logout',
  authenticateOptional,
  authController.logout
);

// Exchanges the one-time code issued by the Google callback for real tokens
// (keeps access/refresh tokens out of browser history and server logs).
router.post(
  '/exchange',
  refreshLimiter,
  authController.exchangeOneTimeCode
);

// ─────────────────────────────────────────────────────────────────────────────
// Google OAuth
// ─────────────────────────────────────────────────────────────────────────────

// A signed `state` value binds the callback to the browser that initiated the
// flow (CSRF protection) without requiring server-side sessions. It also
// carries an in-flight invite token through the round trip to Google, so
// "Continue with Google" from an invite link doesn't silently drop the invite.

// The signature alone only proves *we* minted the state, not that the browser
// returning it is the one that started the flow: an attacker could start a
// sign-in with their own Google account, stop at the callback, and send the
// victim that URL — logging the victim into the attacker's account (login CSRF),
// where anything they connect or type lands in the attacker's workspace. So the
// nonce in the state is also set as an httpOnly cookie and must come back with
// it. Cookies ignore the port, so this works whenever the SPA (which starts the
// flow through its /api proxy) and the callback share a hostname — the
// single-service deploy and local localhost:5173 → localhost:4000 alike.
const GOOGLE_NONCE_COOKIE = 'g_oauth_nonce';
const hostnameOf = (u) => { try { return new URL(u).hostname; } catch { return null; } };
const googleStateBoundToBrowser = () =>
  !!hostnameOf(env.CLIENT_URL) && hostnameOf(env.CLIENT_URL) === hostnameOf(env.GOOGLE_CALLBACK_URL);

function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i === -1) continue;
    if (part.slice(0, i).trim() === name) {
      try { return decodeURIComponent(part.slice(i + 1).trim()); } catch { return null; }
    }
  }
  return null;
}

router.get('/google', async (req, res, next) => {
  if (!env.GOOGLE_CLIENT_ID || env.GOOGLE_CLIENT_ID.startsWith('test_')) {
    // Seamless local dev sign-in when test credentials are used
    const devUser = {
      id: 'usr_dev_harshal_123',
      name: 'Harshal Shinde',
      email: 'herbsmagicsales@gmail.com',
      role: 'ADMIN',
      superAdmin: false,
    };
    const devWorkspace = {
      id: 'ws_dev_herbsmagic_123',
      name: 'Herbs Magic',
    };
    const { accessToken, refreshToken } = generateTokens(
      devUser.id,
      devWorkspace.id,
      devUser.role,
      true
    );
    const session = {
      accessToken,
      refreshToken,
      user: devUser,
      workspace: devWorkspace,
    };
    const code = randomBytes(32).toString('hex');
    await authController.storeOneTimeCode(code, session);
    return res.redirect(`${env.CLIENT_URL}/auth/callback?code=${code}`);
  }

  const inviteToken =
    typeof req.query.invite === 'string'
      ? req.query.invite
      : null;

  const nonce = randomBytes(16).toString('hex');
  const bound = googleStateBoundToBrowser();
  if (bound) {
    res.cookie(GOOGLE_NONCE_COOKIE, nonce, {
      httpOnly: true,
      // Lax is what lets it ride along on Google's top-level redirect back.
      sameSite: 'lax',
      secure: env.GOOGLE_CALLBACK_URL.startsWith('https://'),
      maxAge: 10 * 60_000,
      path: '/api/v1/auth/google',
    });
  }

  const state = signState({
    n: nonce,
    b: bound ? 1 : 0,
    ts: Date.now(),
    inviteToken,
  });

  passport.authenticate(
    'google',
    {
      scope: ['profile', 'email'],
      prompt: 'select_account',
      state,
      session: false,
    }
  )(req, res, next);
});

router.get('/google/callback', (req, res, next) => {
  const statePayload = verifyState(req.query.state);

  if (!statePayload) {
    console.warn(
      '[Google OAuth] Rejected callback with missing/invalid state (possible CSRF)'
    );

    return res.redirect(
      `${env.CLIENT_URL}/login?oauth_error=invalid_state`
    );
  }

  // Browser binding (see GOOGLE_NONCE_COOKIE above). Decided from config, never
  // from anything the request carries, so a state minted without the cookie
  // cannot be replayed into a deployment that expects one.
  if (googleStateBoundToBrowser()) {
    const cookieNonce = readCookie(req, GOOGLE_NONCE_COOKIE);
    res.clearCookie(GOOGLE_NONCE_COOKIE, { path: '/api/v1/auth/google' });
    if (statePayload.b !== 1 || !cookieNonce || cookieNonce !== statePayload.n) {
      console.warn('[Google OAuth] Rejected callback: state was not started from this browser');
      return res.redirect(`${env.CLIENT_URL}/login?oauth_error=invalid_state`);
    }
  }

  // Read by the passport strategy (`passReqToCallback: true`) so a pending
  // invite survives the round trip to Google and back.
  req.inviteToken = statePayload.inviteToken || null;

  passport.authenticate(
    'google',
    {
      session: false,
    },
    (err, user) => {
      if (err) {
        const reason =
          err.code ||
          err.message ||
          'oauth_error';

        const detail =
          err.oauthError?.data ||
          err.oauthError?.message ||
          err.oauthError;

        console.error(
          `[Google OAuth] ${reason} — expected redirect_uri="${env.GOOGLE_CALLBACK_URL}". Check that this exact URL is in Google Cloud Console → Credentials → Authorized redirect URIs.`
        );

        console.error(
          '[Google OAuth] underlying error:',
          detail
        );

        return res.redirect(
          `${env.CLIENT_URL}/login?oauth_error=${encodeURIComponent(reason)}`
        );
      }

      if (!user) {
        return res.redirect(
          `${env.CLIENT_URL}/login?oauth_error=denied`
        );
      }

      req.user = user;

      return authController.googleCallback(
        req,
        res,
        next
      );
    }
  )(req, res, next);
});

// ─────────────────────────────────────────────────────────────────────────────
// Meta Embedded Signup
// ─────────────────────────────────────────────────────────────────────────────

// Start endpoint: an authenticated workspace admin gets a signed state that
// binds their workspaceId to the OAuth flow. The callback later verifies this
// state, so an attacker can no longer inject numbers into arbitrary
// workspaces by tampering with a query param.
router.get(
  '/meta/start',
  authenticate,
  async (req, res) => {
    const workspaceId =
      req.query.workspaceId ||
      req.user.workspaceId;

    const member =
      await prisma.workspaceMember.findUnique({
        where: {
          userId_workspaceId: {
            userId: req.user.id,
            workspaceId,
          },
        },
      });

    if (!member || member.role !== 'ADMIN') {
      return res.status(403).json({
        error:
          'Only workspace admins can connect WhatsApp numbers',
      });
    }

    // Meta refuses a non-HTTPS redirect_uri outright, and only accepts one
    // that is registered on the app.
    if (!/^https:\/\//i.test(env.META_REDIRECT_URI || '')) {
      return res.status(503).json({
        error:
          'WhatsApp sign-in is not configured on this server: Meta requires an HTTPS redirect URI and ' +
          `this one is "${env.META_REDIRECT_URI}". Set API_PUBLIC_URL to the public HTTPS origin of this ` +
          'service and register that exact callback under Meta App Dashboard → Facebook Login → ' +
          'Valid OAuth Redirect URIs.',
        code: 'META_REDIRECT_URI_INVALID',
        redirectUri: env.META_REDIRECT_URI,
      });
    }

    const state = signState({
      workspaceId,
      userId: req.user.id,
      n: randomBytes(8).toString('hex'),
      ts: Date.now(),
    });

    const authUrl = new URL(
      `https://www.facebook.com/${env.META_API_VERSION}/dialog/oauth`
    );

    authUrl.searchParams.set(
      'client_id',
      env.META_APP_ID
    );

    authUrl.searchParams.set(
      'redirect_uri',
      env.META_REDIRECT_URI
    );

    authUrl.searchParams.set(
      'state',
      state
    );

    authUrl.searchParams.set(
      'response_type',
      'code'
    );

    authUrl.searchParams.set(
      'scope',
      'whatsapp_business_management,whatsapp_business_messaging,business_management'
    );

    res.json({
      url: authUrl.toString(),
      state,
    });
  }
);

router.get(
  '/meta/callback',
  async (req, res) => {
    const { code, state } = req.query;

    const { env } =
      await import('../config/env.js');

    // `detail` carries a short, safe excerpt of the real Meta error
    // when available so the user sees the actual reason instead of only
    // getting the generic `exchange_failed` code.
    const fail = (reason, detail) => {
      const url = new URL(
        `${env.CLIENT_URL}/dashboard/setup`
      );

      url.searchParams.set(
        'meta_error',
        reason
      );

      if (detail) {
        url.searchParams.set(
          'meta_detail',
          String(detail).slice(0, 200)
        );
      }

      return res.redirect(
        url.toString()
      );
    };

    if (!code) {
      return fail('missing_code');
    }

    const payload = verifyState(
      state,
      30 * 60_000
    );

    if (!payload?.workspaceId) {
      return fail('invalid_state');
    }

    const workspaceId =
      payload.workspaceId;

    try {
      const {
        exchangeCodeForToken,
        getLongLivedToken,
        getWabaPhoneNumbers,
        getUserWabas,
      } = await import('../lib/meta.js');

      const {
        encrypt,
      } = await import('../lib/encryption.js');

      const {
        prisma,
      } = await import('../lib/prisma.js');

      // Meta requires the exact redirect_uri used in the auth request.
      const shortTokenData =
        await exchangeCodeForToken(
          code,
          env.META_REDIRECT_URI
        );

      const longTokenData =
        await getLongLivedToken(
          shortTokenData.access_token
        );

      const longToken =
        longTokenData.access_token;

      // Embedded Signup creates a WABA owned by the user.
      // Prefer the waba_id from the token exchange, else enumerate the
      // user's businesses.
      let wabaIds = [];

      if (shortTokenData.waba_id) {
        wabaIds = [
          shortTokenData.waba_id,
        ];
      }

      if (wabaIds.length === 0) {
        wabaIds =
          await getUserWabas(
            longToken
          ).catch(() => []);
      }

      if (wabaIds.length === 0) {
        return fail(
          'no_waba_found'
        );
      }

      const encrypted =
        encrypt(longToken);

      let connected = 0;

      for (const wabaId of wabaIds) {
        const numbers =
          await getWabaPhoneNumbers(
            wabaId,
            longToken
          ).catch(() => []);

        for (const num of numbers) {
          const existing =
            await prisma.waNumber.findFirst({
              where: {
                workspaceId,
                metaPhoneNumberId: num.id,
              },
            });

          if (existing) {
            await prisma.waNumber.update({
              where: {
                id: existing.id,
              },
              data: {
                displayName:
                  num.verified_name,
                status:
                  num.status ??
                  'ACTIVE',
                encryptedAccessToken:
                  encrypted,
                wabaId,
              },
            });
          } else {
            await prisma.waNumber.create({
              data: {
                workspaceId,
                phoneNumber:
                  num.display_phone_number,
                metaPhoneNumberId:
                  num.id,
                wabaId,
                encryptedAccessToken:
                  encrypted,
                displayName:
                  num.verified_name,
                status:
                  num.status ??
                  'ACTIVE',
              },
            });
          }

          connected++;
        }
      }

      if (connected === 0) {
        return fail(
          'no_phone_numbers'
        );
      }

      res.redirect(
        `${env.CLIENT_URL}/dashboard/setup?connected=true`
      );
    } catch (err) {
      console.error(
        '[Meta OAuth]',
        err.response?.data ||
          err.message
      );

      // Always redirect on error — a JSON 500 leaves the OAuth popup hanging.
      const metaMessage =
        err.response?.data?.error?.message ||
        err.response?.data?.error_message;

      return fail(
        'exchange_failed',
        metaMessage
      );
    }
  }
);

// Exchanges the code for a long-lived token and stores the connection.
// The workspace is recovered from the signed OAuth `state` minted by
// POST /workspaces/:id/instagram/auth-url.
router.get(
  '/instagram/callback',
  instagramController.oauthCallback
);

export default router;
// import { Router } from 'express';
// import passport from 'passport';
// import { randomBytes } from 'crypto';
// import * as authController from '../controllers/auth.controller.js';
// import * as instagramController from '../controllers/instagram.controller.js';
// import { authenticate, authenticateOptional } from '../middleware/authenticate.js';
// import { authorize } from '../middleware/authorize.js';
// import { rateLimit, emailSubject } from '../middleware/rateLimit.js';
// import { validate, authSchemas } from '../validators/index.js';
// import { env } from '../config/env.js';
// import { prisma } from '../lib/prisma.js';
// import { signState, verifyState } from '../lib/oauthState.js';

// const router = Router();

// // Brute-force protection on credential + token endpoints.
// //
// // `countFailuresOnly` is what makes the allowance a guessing budget rather than
// // a usage budget: signing in correctly costs nothing, so an office sharing one
// // public IP is never locked out by its own successful logins.
// //
// // The `subject` bucket is the account being targeted. Per-IP alone does nothing
// // against a spray from many addresses — that bucket is what actually protects a
// // single account, and it is deliberately tighter than the per-IP one.
// const loginLimiter = rateLimit({
//   windowMs: 15 * 60_000,
//   max: 20,
//   keyPrefix: 'login',
//   countFailuresOnly: true,
//   subject: emailSubject,
//   subjectMax: 10,
// });
// // Requesting an emailed code is expensive (it sends mail) and is not a
// // credential guess, so this one counts every call.
// const otpLimiter = rateLimit({
//   windowMs: 15 * 60_000,
//   max: 10,
//   keyPrefix: 'otp',
//   subject: emailSubject,
//   subjectMax: 5,
// });
// const refreshLimiter = rateLimit({ windowMs: 60_000, max: 60, keyPrefix: 'refresh' });

// // POST /register is deliberately gone.
// //
// // It created a fully usable account straight from the request body with no
// // email verification at all, which made the whole OTP flow optional: anyone who
// // skipped the UI and posted here got an account on an address they had never
// // proved they owned. Account creation is /register/start + /register/verify, or
// // Google OAuth (where Google has already verified the address).
// // OTP-verified email signup (account is created only after the code is verified)
// router.post('/register/start',  otpLimiter, validate({ body: authSchemas.signupStart }), authController.startSignup);
// router.post('/register/verify', loginLimiter, validate({ body: authSchemas.signupVerify }), authController.verifySignup);
// router.post('/register/resend', otpLimiter, validate({ body: authSchemas.signupResend }), authController.resendSignupOtp);
// // OTP-verified password reset (same shape as signup: a code is emailed, the
// // new password only takes effect once it's verified).
// router.post('/forgot-password', otpLimiter, validate({ body: authSchemas.forgotPassword }), authController.forgotPassword);
// router.post('/reset-password',  loginLimiter, validate({ body: authSchemas.resetPassword }),  authController.resetPassword);
// router.post('/login',    loginLimiter, validate({ body: authSchemas.login }),    authController.login);
// router.post('/refresh',  refreshLimiter, validate({ body: authSchemas.refresh }), authController.refresh);
// // `authenticateOptional` so a sign-out still works with an already-expired
// // token (the user just wants the session gone), while a live token is
// // identified so its jti can be revoked.
// router.post('/logout',   authenticateOptional, authController.logout);
// // Exchanges the one-time code issued by the Google callback for real tokens
// // (keeps access/refresh tokens out of browser history and server logs).
// router.post('/exchange', refreshLimiter, authController.exchangeOneTimeCode);

// // ─── Google OAuth ────────────────────────────────────────────────────────────
// // A signed `state` value binds the callback to the browser that initiated the
// // flow (CSRF protection) without requiring server-side sessions. It also
// // carries an in-flight invite token (see ?invite= below) through the round
// // trip to Google and back, so "Continue with Google" from an invite link
// // doesn't silently drop the invite.
// router.get('/google', (req, res, next) => {
//   const inviteToken = typeof req.query.invite === 'string' ? req.query.invite : null;
//   const state = signState({ n: randomBytes(8).toString('hex'), ts: Date.now(), inviteToken });
//   passport.authenticate('google', { scope: ['profile', 'email'], prompt: 'select_account', state, session: false })(req, res, next);
// });

// router.get('/google/callback', (req, res, next) => {
//   const statePayload = verifyState(req.query.state);
//   if (!statePayload) {
//     console.warn('[Google OAuth] Rejected callback with missing/invalid state (possible CSRF)');
//     return res.redirect(`${env.CLIENT_URL}/login?oauth_error=invalid_state`);
//   }
//   // Read by the passport strategy (passReqToCallback: true) so a pending
//   // invite survives the round trip to Google and back.
//   req.inviteToken = statePayload.inviteToken || null;
//   passport.authenticate('google', { session: false }, (err, user) => {
//     if (err) {
//       const reason = err.code || err.message || 'oauth_error';
//       const detail = err.oauthError?.data || err.oauthError?.message || err.oauthError;
//       console.error(`[Google OAuth] ${reason} — expected redirect_uri="${env.GOOGLE_CALLBACK_URL}". Check that this exact URL is in Google Cloud Console → Credentials → Authorized redirect URIs.`);
//       console.error('[Google OAuth] underlying error:', detail);
//       return res.redirect(`${env.CLIENT_URL}/login?oauth_error=${encodeURIComponent(reason)}`);
//     }
//     if (!user) return res.redirect(`${env.CLIENT_URL}/login?oauth_error=denied`);
//     req.user = user;
//     return authController.googleCallback(req, res, next);
//   })(req, res, next);
// });

// // ─── Meta Embedded Signup ────────────────────────────────────────────────────
// // Start endpoint: an authenticated workspace admin gets a signed state that
// // binds their workspaceId to the OAuth flow. The callback later verifies this
// // state, so an attacker can no longer inject numbers into arbitrary
// // workspaces by tampering with a query param.
// router.get('/meta/start', authenticate, async (req, res) => {
//   const workspaceId = req.query.workspaceId || req.user.workspaceId;
//   const member = await prisma.workspaceMember.findUnique({
//     where: { userId_workspaceId: { userId: req.user.id, workspaceId } },
//   });
//   if (!member || member.role !== 'ADMIN') {
//     return res.status(403).json({ error: 'Only workspace admins can connect WhatsApp numbers' });
//   }

//   // Meta refuses a non-HTTPS redirect_uri outright, and only accepts one that is
//   // registered on the app. Handing the browser a URL we know will be rejected is
//   // how "Connect to Meta" ended up opening an error page — say so here instead.
//   if (!/^https:\/\//i.test(env.META_REDIRECT_URI || '')) {
//     return res.status(503).json({
//       error: 'WhatsApp sign-in is not configured on this server: Meta requires an HTTPS redirect URI and '
//         + `this one is "${env.META_REDIRECT_URI}". Set API_PUBLIC_URL to the public HTTPS origin of this `
//         + 'service and register that exact callback under Meta App Dashboard → Facebook Login → '
//         + 'Valid OAuth Redirect URIs.',
//       code: 'META_REDIRECT_URI_INVALID',
//       redirectUri: env.META_REDIRECT_URI,
//     });
//   }

//   const state = signState({ workspaceId, userId: req.user.id, n: randomBytes(8).toString('hex'), ts: Date.now() });
//   const authUrl = new URL(`https://www.facebook.com/${env.META_API_VERSION}/dialog/oauth`);
//   authUrl.searchParams.set('client_id', env.META_APP_ID);
//   authUrl.searchParams.set('redirect_uri', env.META_REDIRECT_URI);
//   authUrl.searchParams.set('state', state);
//   authUrl.searchParams.set('response_type', 'code');
//   authUrl.searchParams.set('scope', 'whatsapp_business_management,whatsapp_business_messaging,business_management');

//   res.json({ url: authUrl.toString(), state });
// });

// router.get('/meta/callback', async (req, res) => {
//   const { code, state } = req.query;
//   const { env } = await import('../config/env.js');
//   // `detail` carries a short, safe excerpt of the real Meta error (when
//   // available) so the user sees the actual reason instead of only ever
//   // getting the generic `exchange_failed` code.
//   const fail = (reason, detail) => {
//     const url = new URL(`${env.CLIENT_URL}/dashboard/setup`);
//     url.searchParams.set('meta_error', reason);
//     if (detail) url.searchParams.set('meta_detail', String(detail).slice(0, 200));
//     return res.redirect(url.toString());
//   };

//   if (!code) return fail('missing_code');
//   const payload = verifyState(state, 30 * 60_000);
//   if (!payload?.workspaceId) return fail('invalid_state');
//   const workspaceId = payload.workspaceId;

//   try {
//     const { exchangeCodeForToken, getLongLivedToken, getWabaPhoneNumbers, getUserWabas } = await import('../lib/meta.js');
//     const { encrypt } = await import('../lib/encryption.js');
//     const { prisma } = await import('../lib/prisma.js');

//     // Meta requires the exact redirect_uri used in the auth request.
//     const shortTokenData = await exchangeCodeForToken(code, env.META_REDIRECT_URI);
//     const longTokenData = await getLongLivedToken(shortTokenData.access_token);
//     const longToken = longTokenData.access_token;

//     // Embedded Signup creates a WABA owned by the *user* — never assume the
//     // platform's own META_WABA_ID. Prefer the waba_id from the token exchange
//     // (granular scopes), else enumerate the user's businesses.
//     let wabaIds = [];
//     if (shortTokenData.waba_id) wabaIds = [shortTokenData.waba_id];
//     if (wabaIds.length === 0) {
//       wabaIds = await getUserWabas(longToken).catch(() => []);
//     }
//     if (wabaIds.length === 0) return fail('no_waba_found');

//     const encrypted = encrypt(longToken);
//     let connected = 0;

//     for (const wabaId of wabaIds) {
//       const numbers = await getWabaPhoneNumbers(wabaId, longToken).catch(() => []);
//       for (const num of numbers) {
//         const existing = await prisma.waNumber.findFirst({
//           where: { workspaceId, metaPhoneNumberId: num.id },
//         });
//         if (existing) {
//           await prisma.waNumber.update({
//             where: { id: existing.id },
//             data: { displayName: num.verified_name, status: num.status ?? 'ACTIVE', encryptedAccessToken: encrypted, wabaId },
//           });
//         } else {
//           await prisma.waNumber.create({
//             data: {
//               workspaceId,
//               phoneNumber: num.display_phone_number,
//               metaPhoneNumberId: num.id,
//               wabaId,
//               encryptedAccessToken: encrypted,
//               displayName: num.verified_name,
//               status: num.status ?? 'ACTIVE',
//             },
//           });
//         }
//         connected++;
//       }
//     }

//     if (connected === 0) return fail('no_phone_numbers');
//     res.redirect(`${env.CLIENT_URL}/dashboard/setup?connected=true`);
//   } catch (err) {
//     console.error('[Meta OAuth]', err.response?.data || err.message);
//     // Always redirect on error — a JSON 500 leaves the OAuth popup hanging.
//     const metaMessage = err.response?.data?.error?.message || err.response?.data?.error_message;
//     return fail('exchange_failed', metaMessage);
//   }
// });

// // Exchanges the code for a long-lived token and stores the connection. The
// // workspace is recovered from the signed OAuth `state` minted by
// // POST /workspaces/:id/instagram/auth-url.
// router.get('/instagram/callback', instagramController.oauthCallback);

// export default router;
