"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VmServiceClient = void 0;
const ws_1 = __importDefault(require("ws"));
class VmServiceClient {
    uri;
    ws;
    messageId = 1;
    constructor(uri) {
        this.uri = uri;
    }
    connect() {
        return new Promise((resolve, reject) => {
            this.ws = new ws_1.default(this.uri);
            this.ws.on('open', () => {
                resolve();
            });
            this.ws.on('error', (err) => {
                reject(err);
            });
        });
    }
    sendRpc(method, params = {}) {
        return new Promise((resolve, reject) => {
            if (!this.ws || this.ws.readyState !== ws_1.default.OPEN) {
                reject(new Error('VM not connected'));
                return;
            }
            const id = this.messageId++;
            const payload = { jsonrpc: '2.0', method, params, id };
            const handler = (data) => {
                try {
                    const resp = JSON.parse(data.toString());
                    if (resp.id === id) {
                        this.ws?.off('message', handler);
                        if (resp.error)
                            reject(resp.error);
                        else
                            resolve(resp.result);
                    }
                }
                catch (e) { }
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
exports.VmServiceClient = VmServiceClient;
