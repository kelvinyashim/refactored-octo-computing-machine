"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.WsServer = void 0;
const ws_1 = require("ws");
const device_session_1 = require("../device_manager/device_session");
const crypto = __importStar(require("crypto"));
class WsServer {
    store;
    router;
    wss;
    constructor(store, router) {
        this.store = store;
        this.router = router;
    }
    attach(server) {
        this.wss = new ws_1.WebSocketServer({ server, path: '/dev' });
        this.wss.on('connection', (ws) => {
            const sessionId = crypto.randomUUID();
            const session = (0, device_session_1.createDeviceSession)(sessionId, ws);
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
            ws.on('message', (data) => {
                try {
                    const raw = data.toString('utf-8');
                    const message = JSON.parse(raw);
                    this.router.handleMessage(session, message);
                }
                catch (err) {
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
    close() {
        if (this.wss) {
            for (const client of this.wss.clients) {
                client.terminate();
            }
            this.wss.close();
        }
    }
}
exports.WsServer = WsServer;
