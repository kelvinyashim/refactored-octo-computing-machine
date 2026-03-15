"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageRouter = void 0;
class MessageRouter {
    store;
    // In a real implementation we would likely inject a logger and VM bridge here,
    // but for the sake of structure we pass dependencies to handle routes.
    // We'll mock the vmServiceProxy for now, which normally comes from the VM Bridge.
    constructor(store) {
        this.store = store;
    }
    handleMessage(session, message) {
        if (message.type !== 'heartbeat') {
            console.log(`[WS] IN  | ${session.sessionId} | ${message.type}`);
        }
        switch (message.type) {
            case 'device_connect':
                this.handleDeviceConnect(session, message);
                break;
            case 'heartbeat':
                this.handleHeartbeat(session, message);
                break;
            case 'reload_request':
                this.handleReloadRequest(session, message);
                break;
            case 'log_event':
                this.handleLogEvent(session, message);
                break;
            default:
                console.warn(`[WS] Unhandled message type: ${message.type}`);
        }
    }
    handleDeviceConnect(session, msg) {
        session.deviceId = msg.deviceId;
        session.platform = msg.platform;
        session.runtimeVersion = msg.runtimeVersion;
        session.status = 'active';
        const ack = {
            type: 'device_ack',
            timestamp: new Date().toISOString(),
            sessionId: session.sessionId,
            project: 'flutterlink_project', // TODO: Get from ProjectInfo
            vmServiceProxy: `ws://localhost:5173/vm`, // TODO: Make dynamic
            serverVersion: '1.0.0'
        };
        console.log(`[WS] Device connected: ${msg.deviceId} (${msg.platform})`);
        this.store.broadcastToSession(session.sessionId, ack);
    }
    handleHeartbeat(session, msg) {
        session.lastHeartbeat = Date.now();
    }
    handleReloadRequest(session, msg) {
        console.log(`[HotReload] Device ${session.deviceId} requested ${msg.mode} reload.`);
        // TODO: Forward to VM Bridge
    }
    handleLogEvent(session, msg) {
        // TODO: Send to LogStore
    }
}
exports.MessageRouter = MessageRouter;
