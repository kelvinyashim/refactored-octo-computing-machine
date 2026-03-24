import express, { Express } from 'express';
import cors from 'cors';
import path from 'path';
import { Server } from 'http';
import healthRoute from './routes/health';
import connectRoute from './routes/connect';
import devicesRoute from './routes/devices';
import logsRoute from './routes/logs';

import { DeviceStore } from '../device_manager/device_store';
import { ReloadForwarder } from '../vm_bridge/reload_forwarder';

export class HttpServer {
  public readonly app: Express;
  private server?: Server;

  constructor(
    private store: DeviceStore,
    private reloadForwarder: ReloadForwarder
  ) {
    this.app = express();
    this.setupMiddlewares();
    this.setupRoutes();
  }

  private setupMiddlewares() {
    this.app.use(cors());
    this.app.use(express.json());
    // Serve static files from the public directory
    const publicPath = path.join(__dirname, 'public');
    this.app.use(express.static(publicPath));
  }

  private setupRoutes() {
    this.app.get('/health', (req, res) => res.json({ status: 'ok' }));
    
    this.app.get('/devices', (req, res) => {
      const devices = this.store.getAllSessions().map(s => ({
        deviceId: s.deviceId,
        platform: s.platform,
        runtimeVersion: s.runtimeVersion,
        status: s.status
      }));
      res.json({ devices });
    });

    this.app.post('/vm/hotReload', (req, res) => {
      this.reloadForwarder.triggerReload('dash-' + Date.now(), 'hot');
      res.json({ status: 'triggered' });
    });

    this.app.post('/vm/hotRestart', (req, res) => {
      this.reloadForwarder.triggerReload('dash-' + Date.now(), 'restart');
      res.json({ status: 'triggered' });
    });
  }

  public listen(port: number, host: string): Promise<Server> {
    return new Promise((resolve, reject) => {
      try {
        this.server = this.app.listen(port, host, () => {
          resolve(this.server!);
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  public close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.server) {
        resolve();
        return;
      }
      this.server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}
