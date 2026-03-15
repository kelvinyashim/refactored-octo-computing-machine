"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogBroadcaster = void 0;
class LogBroadcaster {
    store;
    constructor(store) {
        this.store = store;
    }
    broadcast(log) {
        const msg = {
            type: 'log_broadcast',
            timestamp: log.timestamp || new Date().toISOString(),
            sessionId: 'server',
            level: log.level,
            message: log.message,
            source: log.source === 'device' ? 'server' : 'flutter'
        };
        // Broadcast log from device back to CLI and other devices
        this.store.broadcast(msg);
    }
}
exports.LogBroadcaster = LogBroadcaster;
