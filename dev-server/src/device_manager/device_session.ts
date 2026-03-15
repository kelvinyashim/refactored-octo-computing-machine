import { WebSocket } from 'ws';

export interface DeviceSession {
  sessionId: string;
  deviceId: string;
  platform: 'ios' | 'android';
  runtimeVersion: string;
  connectedAt: string;
  lastHeartbeat: number;
  ws: WebSocket;
  status: 'pending' | 'active';
}

export function createDeviceSession(
  sessionId: string,
  ws: WebSocket
): DeviceSession {
  return {
    sessionId,
    deviceId: '',
    platform: 'android', // default until connected
    runtimeVersion: '',
    connectedAt: new Date().toISOString(),
    lastHeartbeat: Date.now(),
    ws,
    status: 'pending'
  };
}
