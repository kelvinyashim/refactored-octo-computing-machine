"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceStore = void 0;
class DeviceStore {
    sessions = new Map();
    addSession(session) {
        this.sessions.set(session.sessionId, session);
    }
    getSession(sessionId) {
        return this.sessions.get(sessionId);
    }
    removeSession(sessionId) {
        this.sessions.delete(sessionId);
    }
    getAllSessions() {
        return Array.from(this.sessions.values());
    }
    getActiveSessions() {
        return this.getAllSessions().filter((s) => s.status === 'active');
    }
    broadcast(message) {
        const data = JSON.stringify(message);
        for (const session of this.getActiveSessions()) {
            if (session.ws.readyState === 1 /* OPEN */) {
                session.ws.send(data);
            }
        }
    }
    broadcastToSession(sessionId, message) {
        const session = this.getSession(sessionId);
        if (session && session.ws.readyState === 1) {
            session.ws.send(JSON.stringify(message));
        }
    }
}
exports.DeviceStore = DeviceStore;
