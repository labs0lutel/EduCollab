import { QueueEvents, Worker } from 'bullmq';
import { createClient } from 'redis';
import pino from 'pino';
import { z } from 'zod';

const logger = pino({
  name: 'educollab-worker',
  level: process.env.LOG_LEVEL ?? 'info'
});

const redisUrl = process.env.REDIS_URL ?? 'redis://redis:6379';

const redis = createClient({ url: redisUrl });

const queueName = process.env.WORK_QUEUE ?? 'educollab-jobs';

const notificationPayloadSchema = z.object({
  recipientId: z.string(),
  channel: z.enum(['email', 'in-app']),
  template: z.string(),
  context: z.record(z.any())
});

async function bootstrap() {
  await redis.connect();
  logger.info({ queueName }, 'Worker bootstrapped');

  const worker = new Worker(
    queueName,
    async (job) => {
      switch (job.name) {
        case 'dispatch-notification': {
          const payload = notificationPayloadSchema.parse(job.data);
          logger.info({ jobId: job.id, payload }, 'Dispatching notification');
          // TODO: integrate with notification provider
          return true;
        }
        default:
          logger.warn({ jobName: job.name }, 'Unhandled job type');
          return null;
      }
    },
    {
      connection: {
        url: redisUrl
      }
    }
  );

  const queueEvents = new QueueEvents(queueName, {
    connection: {
      url: redisUrl
    }
  });

  queueEvents.on('completed', ({ jobId }) => {
    logger.info({ jobId }, 'Job completed');
  });

  queueEvents.on('failed', ({ jobId, failedReason }) => {
    logger.error({ jobId, failedReason }, 'Job failed');
  });

  const shutdown = async () => {
    logger.info('Shutting down worker');
    await queueEvents.close();
    await worker.close();
    await redis.disconnect();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

bootstrap().catch((error) => {
  logger.error({ error }, 'Worker crashed');
  process.exit(1);
});

