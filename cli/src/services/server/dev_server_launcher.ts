import { spawn, ChildProcess } from 'child_process';
import * as path from 'path';
import { Logger } from '../../utils/logger';

export class DevServerLauncher {
  private process?: ChildProcess;

  public async start(port: number, host: string, vmUri: string, connectionUrl: string): Promise<void> {
    Logger.step(`Launching Dev Server on ${host}:${port}...`);

    return new Promise((resolve, reject) => {
      // Assuming dev-server is compiled and available in ../dev-server/dist/index.js relative to monorepo root
      const serverPath = path.resolve(__dirname, '../../../../dev-server/dist/index.js');
      
      this.process = spawn('node', [serverPath], {
        env: {
          ...process.env,
          FLUTTERLINK_PORT: port.toString(),
          FLUTTERLINK_HOST: host,
          FLUTTERLINK_VM_URI: vmUri,
          FLUTTERLINK_CONNECTION_URL: connectionUrl
        },
        stdio: 'pipe' // Pipe output for potential debugging
      });

      this.process.stdout?.on('data', (data) => {
        const msg = data.toString();
        // Look for the "Ready" log from dev-server over stdout
        if (msg.includes('[DevServer] Ready')) {
          Logger.success('Dev Server is healthy & running.');
          resolve();
        }
      });

      this.process.stderr?.on('data', (data) => {
        // We log errors from dev server silently or verbose unless needed
      });

      this.process.on('error', (err) => {
        Logger.error('Failed to start Dev Server', err);
        reject(err);
      });

      // Timeout fallback
      setTimeout(() => {
        reject(new Error('Dev Server launch timed out (10s)'));
      }, 10000);
    });
  }

  public stop() {
    this.process?.kill();
  }
}
