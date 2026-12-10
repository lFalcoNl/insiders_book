import { app } from './app';
import { env } from './config/env';
import { startKeepAlive } from './lib/keep-alive';
import { prisma } from './lib/prisma';

const SHUTDOWN_TIMEOUT_MS = 10000;

const server = app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
  startKeepAlive();
});

const shutdown = (signal: string) => {
  console.log(`${signal} received, closing the server`);
  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection', reason);
});
