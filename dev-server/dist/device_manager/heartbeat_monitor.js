"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeartbeatMonitor = void 0;
class HeartbeatMonitor {
    store;
    intervalId;
    checkIntervalMs = 15000;
    timeoutMs = 30000;
    constructor(store) {
        this.store = store;
    }
    start() {
        this.stop();
        this.intervalId = setInterval(() => this.checkHeartbeats(), this.checkIntervalMs);
    }
    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = undefined;
        }
    }
    checkHeartbeats() {
        const now = Date.now();
        for (const session of this.store.getAllSessions()) {
            // Allow some grace period for pending sessions
            if (session.status === 'pending' && now - new Date(session.connectedAt).getTime() > 10000) {
                console.warn(`[Heartbeat] Disconnecting pending session ${session.sessionId} (timeout)`);
                session.ws.terminate();
                this.store.removeSession(session.sessionId);
                continue;
            }
            // Check active sessions
            if (session.status === 'active' && now - session.lastHeartbeat > this.timeoutMs) {
                console.warn(`[Heartbeat] Disconnecting dead device ${session.deviceId} (no heartbeat)`);
                session.ws.terminate();
                this.store.removeSession(session.sessionId);
            }
        }
    }
}
exports.HeartbeatMonitor = HeartbeatMonitor;
