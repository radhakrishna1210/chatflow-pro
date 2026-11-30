import { Worker } from 'bullmq';
import { createBullConnection, logRedisError } from '../lib/redis.js';
import { env } from '../config/env.js';
import { sendEmailWithProvider } from '../services/email/emailProvider.factory.js';
import { buildEmailHtml } from '../services/email.service.js';

async function processEmail(job) {
  const { type, to, payload, workspaceId } = job.data;
  const { subject, html } = buildEmailHtml(type, payload);
  await sendEmailWithProvider({ workspaceId, to, subject, html });
}

export function startEmailWorker() {
  const worker = new Worker('emails', processEmail, {
    connection: createBullConnection('email-worker'),
    concurrency: 5,
    drainDelay: env.WORKER_DRAIN_DELAY_SEC,
    stalledInterval: env.WORKER_STALLED_INTERVAL_MS,
  });

  worker.on('error', (err) => logRedisError('email-worker', err));
  worker.on('completed', (job) => console.log(`[EmailWorker] Job ${job.id} (${job.data.type}) sent to ${job.data.to}`));
  worker.on('failed', (job, err) => console.error(`[EmailWorker] Job ${job?.id} failed:`, err.message));

  return worker;
}
