import WebSocket from 'ws';

export class VmConnection {
  private ws?: WebSocket;
  private uri: string;
  private connectionRetries = 0;
  private maxRetries = 5;

  constructor(uri: string) {
    this.uri = uri;
  }

  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log(`[VM] Connecting to VM Service at ${this.uri}...`);
      this.ws = new WebSocket(this.uri);

      this.ws.on('open', () => {
        console.log(`[VM] Connected successfully.`);
        this.connectionRetries = 0;
        this.subscribeToStreams();
        resolve();
      });

      this.ws.on('error', (err) => {
        console.error(`[VM] Connection error:`, err.message);
        if (this.connectionRetries === 0) reject(err);
      });

      this.ws.on('close', () => {
        console.log(`[VM] Connection closed.`);
        this.handleDisconnect();
      });

      this.ws.on('message', (data) => {
        this.handleMessage(data.toString());
      });
    });
  }

  private subscribeToStreams() {
    const streams = ['Isolate', 'Debug', 'Stderr', 'Stdout', 'Extension'];
    streams.forEach((streamId, index) => {
      this.sendRpc({
        jsonrpc: '2.0',
        method: 'streamListen',
        params: { streamId },
        id: index + 1
      });
    });
  }

  private handleDisconnect() {
    if (this.connectionRetries < this.maxRetries) {
      this.connectionRetries++;
      console.log(`[VM] Reconnecting in 2s (Attempt ${this.connectionRetries}/${this.maxRetries})...`);
      setTimeout(() => this.connect().catch(() => {}), 2000);
    } else {
      console.error(`[VM] Exceeded max retries. Giving up.`);
      // Emit shutdown event
    }
  }

  public sendRpc(payload: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  private handleMessage(data: string) {
    try {
      const msg = JSON.parse(data);
      // Pass events to proxy/forwarder handlers
      if (msg.method === 'streamNotify') {
        // e.g., event.extensionData
      }
    } catch (e) {
      console.error('[VM] Parse error:', e);
    }
  }
}
