"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VmConnection = void 0;
const ws_1 = __importDefault(require("ws"));
class VmConnection {
    ws;
    uri;
    connectionRetries = 0;
    maxRetries = 5;
    constructor(uri) {
        this.uri = uri;
    }
    connect() {
        return new Promise((resolve, reject) => {
            console.log(`[VM] Connecting to VM Service at ${this.uri}...`);
            this.ws = new ws_1.default(this.uri);
            this.ws.on('open', () => {
                console.log(`[VM] Connected successfully.`);
                this.connectionRetries = 0;
                this.subscribeToStreams();
                resolve();
            });
            this.ws.on('error', (err) => {
                console.error(`[VM] Connection error:`, err.message);
                if (this.connectionRetries === 0)
                    reject(err);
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
    subscribeToStreams() {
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
    handleDisconnect() {
        if (this.connectionRetries < this.maxRetries) {
            this.connectionRetries++;
            console.log(`[VM] Reconnecting in 2s (Attempt ${this.connectionRetries}/${this.maxRetries})...`);
            setTimeout(() => this.connect().catch(() => { }), 2000);
        }
        else {
            console.error(`[VM] Exceeded max retries. Giving up.`);
            // Emit shutdown event
        }
    }
    sendRpc(payload) {
        if (this.ws?.readyState === ws_1.default.OPEN) {
            this.ws.send(JSON.stringify(payload));
        }
    }
    handleMessage(data) {
        try {
            const msg = JSON.parse(data);
            // Pass events to proxy/forwarder handlers
            if (msg.method === 'streamNotify') {
                // e.g., event.extensionData
            }
        }
        catch (e) {
            console.error('[VM] Parse error:', e);
        }
    }
}
exports.VmConnection = VmConnection;
