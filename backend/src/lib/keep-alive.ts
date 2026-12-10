const PING_INTERVAL_MS = 10 * 60 * 1000;
const PING_TIMEOUT_MS = 10000;

export const startKeepAlive = () => {
  const baseUrl = process.env.RENDER_EXTERNAL_URL;
  if (!baseUrl) return;

  const url = `${baseUrl.replace(/\/$/, '')}/api/health`;

  const ping = async () => {
    try {
      await fetch(url, { signal: AbortSignal.timeout(PING_TIMEOUT_MS) });
    } catch (error) {
      console.warn('[keep-alive] ping failed', error instanceof Error ? error.message : error);
    }
  };

  setInterval(ping, PING_INTERVAL_MS).unref();
  console.log(`[keep-alive] pinging ${url} every 10 minutes`);
};
