import { Command } from 'commander';
import * as http from 'http';
import { loadConfig } from '../utils/config';
import { Logger } from '../utils/logger';

export function devicesCommand() {
  const cmd = new Command('devices');
  cmd.description('Lists all currently connected runtime devices');

  cmd.action(() => {
    const config = loadConfig(process.cwd());
    const port = config.port || 5173;

    http.get(`http://localhost:${port}/devices`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          console.log('\n--- Connected Devices ---');
          if (parsed.devices && parsed.devices.length > 0) {
            parsed.devices.forEach((d: any) => {
              console.log(`- ${d.deviceId} (${d.platform}) - Status: ${d.status}`);
            });
          } else {
            console.log('No devices currently connected.');
          }
        } catch (e) {
          Logger.error('Failed to parse response');
        }
      });
    }).on('error', (err) => {
      Logger.error(`Could not connect to Dev Server on port ${port}. Is it running?`);
    });
  });

  return cmd;
}
