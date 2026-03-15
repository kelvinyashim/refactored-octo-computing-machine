import { Command } from 'commander';
import * as http from 'http';
import { loadConfig } from '../utils/config';
import { Logger } from '../utils/logger';

export function logsCommand() {
  const cmd = new Command('logs');
  cmd.description('Fetches recent logs from all connected devices');
  cmd.option('-l, --limit <n>', 'Number of logs to fetch', '100');

  cmd.action((options) => {
    const config = loadConfig(process.cwd());
    const port = config.port || 5173;

    http.get(`http://localhost:${port}/logs?limit=${options.limit}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          console.log('\n--- Recent Logs ---');
          if (parsed.logs && parsed.logs.length > 0) {
            parsed.logs.forEach((l: any) => {
              Logger.deviceLog(l.level, l.message, l.source);
            });
          } else {
            console.log('No logs found.');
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
