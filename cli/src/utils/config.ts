import * as fs from 'fs';
import * as path from 'path';
import { Logger } from './logger';

export interface FlutterLinkConfig {
  port: number;
  host: string | 'auto';
  watchPaths: string[];
  reloadDebounce: number;
  logLevel: 'verbose' | 'debug' | 'info' | 'warning' | 'error';
  qr: {
    size: 'small' | 'large';
    showUrl: boolean;
  };
  devices: {
    heartbeatInterval: number;
    heartbeatTimeout: number;
    maxConnected: number;
  };
  vm: {
    reconnectAttempts: number;
    reconnectDelay: number;
  };
}

const DEFAULT_CONFIG: FlutterLinkConfig = {
  port: 5173,
  host: 'auto',
  watchPaths: ['lib', 'assets'],
  reloadDebounce: 300,
  logLevel: 'info',
  qr: { size: 'large', showUrl: true },
  devices: { heartbeatInterval: 15000, heartbeatTimeout: 30000, maxConnected: 10 },
  vm: { reconnectAttempts: 5, reconnectDelay: 2000 }
};

export function loadConfig(projectRoot: string): FlutterLinkConfig {
  const configPath = path.join(projectRoot, 'flutterlink.config.json');
  if (!fs.existsSync(configPath)) {
    return { ...DEFAULT_CONFIG };
  }

  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch (err) {
    Logger.warn('Failed to parse flutterlink.config.json. Using defaults.');
    return { ...DEFAULT_CONFIG };
  }
}

export function writeConfig(projectRoot: string): void {
  const configPath = path.join(projectRoot, 'flutterlink.config.json');
  fs.writeFileSync(configPath, JSON.stringify(DEFAULT_CONFIG, null, 2));
}
