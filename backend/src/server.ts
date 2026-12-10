import { app } from './app';
import { env } from './config/env';
import { startKeepAlive } from './lib/keep-alive';

app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
  startKeepAlive();
});
