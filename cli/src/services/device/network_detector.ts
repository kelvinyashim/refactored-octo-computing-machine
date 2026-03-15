import * as os from 'os';
import { Logger } from '../../utils/logger';

export function detectNetworkInterface(): string | null {
  const interfaces = os.networkInterfaces();
  const validIps: string[] = [];

  for (const name of Object.keys(interfaces)) {
    const iface = interfaces[name];
    if (!iface) continue;

    for (const alias of iface) {
      if (
        alias.family === 'IPv4' &&
        !alias.internal &&
        // Basic filter for virtual interfaces
        !name.toLowerCase().includes('veth') &&
        !name.toLowerCase().includes('docker') &&
        !name.toLowerCase().includes('vmware') &&
        !name.toLowerCase().includes('wsl')
      ) {
        validIps.push(alias.address);
      }
    }
  }

  if (validIps.length === 0) {
    return null;
  }

  // TODO: Add prompt if length > 1
  if (validIps.length > 1) {
    Logger.warn(`Multiple network interfaces detected. Auto-selecting primary: ${validIps[0]}`);
  }

  return validIps[0];
}
