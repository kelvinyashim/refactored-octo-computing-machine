import portfinder from 'portfinder';
import { Logger } from './logger';

export async function findAvailablePort(preferredPort: number): Promise<number> {
  portfinder.basePort = preferredPort;
  try {
    const port = await portfinder.getPortPromise();
    if (port !== preferredPort) {
      Logger.warn(`Port ${preferredPort} is in use. Trying ${port}...`);
    }
    return port;
  } catch (err) {
    throw new Error(`Could not find an available port starting from ${preferredPort}.`);
  }
}
