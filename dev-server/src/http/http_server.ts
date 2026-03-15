import express, { Express } from 'express';
import cors from 'cors';
import { Server } from 'http';
import healthRoute from './routes/health';
import connectRoute from './routes/connect';
import devicesRoute from './routes/devices';
import logsRoute from './routes/logs';

export class HttpServer {
  public readonly app: Express;
  private server?: Server;

  constructor() {
    this.app = express();
    this.setupMiddlewares();
    this.setupRoutes();
  }

  private setupMiddlewares() {
    this.app.use(cors());
    this.app.use(express.json());
  }

  private setupRoutes() {
    this.app.use('/health', healthRoute);
    this.app.use('/connect', connectRoute);
    this.app.use('/devices', devicesRoute);
    this.app.use('/logs', logsRoute);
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
