import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { DeviceStore } from '../device_manager/device_store';
import { createDeviceSession } from '../device_manager/device_session';
import { MessageRouter } from './message_router';
import { AnyMessage } from './message_types';
import * as crypto from 'crypto';

export class WsServer {
  private wssDevices?: WebSocketServer;
  private wssDashboard?: WebSocketServer;

  constructor(
    private store: DeviceStore,
    private router: MessageRouter,
    private connectionUrl: string
  ) {}

  public attach(server: Server) {
    // 1. Device WebSocket Server (/dev)
    this.wssDevices = new WebSocketServer({ noServer: true });
    
    // 2. Dashboard WebSocket Server (/dashboard)
    this.wssDashboard = new WebSocketServer({ noServer: true });

    server.on('upgrade', (request, socket, head) => {
      const pathname = new URL(request.url!, `http://${request.headers.host}`).pathname;

      if (pathname === '/dev') {
        this.wssDevices!.handleUpgrade(request, socket, head, (ws) => {
          this.wssDevices!.emit('connection', ws, request);
        });
      } else if (pathname === '/dashboard') {
        this.wssDashboard!.handleUpgrade(request, socket, head, (ws) => {
          this.wssDashboard!.emit('connection', ws, request);
        });
      } else {
        socket.destroy();
      }
    });

    this.setupDeviceConnections();
    this.setupDashboardConnections();
  }

  private setupDeviceConnections() {
    this.wssDevices!.on('connection', (ws: WebSocket) => {
      const sessionId = crypto.randomUUID();
      const session = createDeviceSession(sessionId, ws);
      
      this.store.addSession(session);
      console.log(`[WS-Dev] New device connection, assigned sessionId: ${sessionId}`);

      // Expect device_connect within 5 seconds
      const timeoutId = setTimeout(() => {
        if (session.status === 'pending') {
          console.warn(`[WS-Dev] Session ${sessionId} timed out.`);
          ws.terminate();
          this.store.removeSession(sessionId);
        }
      }, 5000);

      ws.on('message', (data: Buffer) => {
        try {
          const raw = data.toString('utf-8');
          const message = JSON.parse(raw) as AnyMessage;
          this.router.handleMessage(session, message);
          
          if (message.type === 'log_event') {
            this.broadcastToDashboard({ type: 'log', payload: message });
          }
        } catch (err) {
          console.error(`[WS-Dev] Parse error:`, err);
        }
      });

      ws.on('close', () => {
        clearTimeout(timeoutId);
        this.store.removeSession(sessionId);
      });
    });
  }

  private setupDashboardConnections() {
    this.wssDashboard!.on('connection', (ws: WebSocket) => {
      console.log(`[WS-Dash] Dashboard client connected.`);
      
      // Send initial project info
      ws.send(JSON.stringify({
        type: 'project_info',
        payload: { 
          name: 'FlutterLink Project', 
          version: '1.0.0',
          connectionUrl: this.connectionUrl
        }
      }));

      ws.on('close', () => console.log(`[WS-Dash] Dashboard client disconnected.`));
    });
  }

  public broadcastToDashboard(message: any) {
    if (!this.wssDashboard) return;
    const raw = JSON.stringify(message);
    this.wssDashboard.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(raw);
      }
    });
  }

  public close() {
    this.wssDevices?.close();
    this.wssDashboard?.close();
  }
}
