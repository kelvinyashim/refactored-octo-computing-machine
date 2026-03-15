import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { DeviceStore } from '../device_manager/device_store';
import { createDeviceSession } from '../device_manager/device_session';
import { MessageRouter } from './message_router';
import { AnyMessage } from './message_types';
import * as crypto from 'crypto';

export class WsServer {
  private wss?: WebSocketServer;

  constructor(
    private store: DeviceStore,
    private router: MessageRouter
  ) {}

  public attach(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/dev' });

    this.wss.on('connection', (ws: WebSocket) => {
      const sessionId = crypto.randomUUID();
      const session = createDeviceSession(sessionId, ws);
      
      this.store.addSession(session);
      console.log(`[WS] New connection established, assigned sessionId: ${sessionId}`);

      // Expect device_connect within 5 seconds
      const timeoutId = setTimeout(() => {
        if (session.status === 'pending') {
          console.warn(`[WS] Session ${sessionId} timed out waiting for device_connect.`);
          ws.terminate();
          this.store.removeSession(sessionId);
        }
      }, 5000);

      ws.on('message', (data: Buffer) => {
        try {
          const raw = data.toString('utf-8');
          const message = JSON.parse(raw) as AnyMessage;
          this.router.handleMessage(session, message);
        } catch (err) {
          console.error(`[WS] Failed to parse message from ${sessionId}:`, err);
        }
      });

      ws.on('close', () => {
        clearTimeout(timeoutId);
        console.log(`[WS] Connection closed: ${sessionId}`);
        this.store.removeSession(sessionId);
      });

      ws.on('error', (err) => {
        console.error(`[WS] Error on session ${sessionId}:`, err);
      });
    });
  }

  public close() {
    if (this.wss) {
      for (const client of this.wss.clients) {
        client.terminate();
      }
      this.wss.close();
    }
  }
}
