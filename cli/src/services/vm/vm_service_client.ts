import WebSocket from 'ws';
import { Logger } from '../../utils/logger';

export class VmServiceClient {
  private ws?: WebSocket;
  private messageId = 1;

  constructor(private uri: string) {}

  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.uri);

      this.ws.on('open', () => {
        resolve();
      });

      this.ws.on('error', (err: any) => {
        reject(err);
      });
    });
  }

  public sendRpc(method: string, params: any = {}): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error('VM not connected'));
        return;
      }

      const id = this.messageId++;
      const payload = { jsonrpc: '2.0', method, params, id };

      const handler = (data: any) => {
        try {
          const resp = JSON.parse(data.toString());
          if (resp.id === id) {
            this.ws?.off('message', handler);
            if (resp.error) reject(resp.error);
            else resolve(resp.result);
          }
        } catch (e) {}
      };

      this.ws.on('message', handler);
      this.ws.send(JSON.stringify(payload));
      
      // Timeout
      setTimeout(() => {
        this.ws?.off('message', handler);
        reject(new Error('VM RPC timeout'));
      }, 5000);
    });
  }
}
