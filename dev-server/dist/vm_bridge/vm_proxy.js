"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VmProxy = void 0;
const ws_1 = require("ws");
class VmProxy {
    vmConnection;
    wss;
    constructor(vmConnection) {
        this.vmConnection = vmConnection;
    }
    attach(server) {
        // Expose proxy at /vm
        this.wss = new ws_1.WebSocketServer({ server, path: '/vm' });
        this.wss.on('connection', (ws) => {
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
exports.VmProxy = VmProxy;
