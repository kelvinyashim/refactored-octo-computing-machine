import WebSocket, { WebSocketServer } from 'ws';
import { Server } from 'http';
import { VmConnection } from './vm_connection';

export class VmProxy {
  private wss?: WebSocketServer;

  constructor(private vmConnection: VmConnection) {}

  public attach(server: Server) {
    // Expose proxy at /vm
    this.wss = new WebSocketServer({ server, path: '/vm' });

    this.wss.on('connection', (ws: WebSocket) => {
      console.log(`[VM-Proxy] Device connected to proxy`);

      ws.on('message', (data) => {
        // Just forward the raw device protocol message (RPC) to the local VM connection!
        this.vmConnection.sendRpc(JSON.parse(data.toString()));
      });

      // NOTE: Normally we need to pipe from VmConnection back to ALL connected proxy sockets
      // For simplicity in this demo, the reload_forwarder intercepts specific ones.
    });
  }
}
