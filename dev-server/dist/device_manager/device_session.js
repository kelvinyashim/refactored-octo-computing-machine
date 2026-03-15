"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDeviceSession = createDeviceSession;
function createDeviceSession(sessionId, ws) {
    return {
        sessionId,
        deviceId: '',
        platform: 'android', // default until connected
        runtimeVersion: '',
        connectedAt: new Date().toISOString(),
        lastHeartbeat: Date.now(),
        ws,
        status: 'pending'
    };
}
