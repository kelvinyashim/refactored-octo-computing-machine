import { DeviceSession } from './device_session';
import { AnyMessage } from '../websocket/message_types';

export class DeviceStore {
  private sessions = new Map<string, DeviceSession>();

  public addSession(session: DeviceSession) {
    this.sessions.set(session.sessionId, session);
  }

  public getSession(sessionId: string): DeviceSession | undefined {
    return this.sessions.get(sessionId);
  }

  public removeSession(sessionId: string) {
    this.sessions.delete(sessionId);
  }

  public getAllSessions(): DeviceSession[] {
    return Array.from(this.sessions.values());
  }

  public getActiveSessions(): DeviceSession[] {
    return this.getAllSessions().filter((s) => s.status === 'active');
  }

  public broadcast(message: AnyMessage) {
    const data = JSON.stringify(message);
    for (const session of this.getActiveSessions()) {
      if (session.ws.readyState === 1 /* OPEN */) {
        session.ws.send(data);
      }
    }
  }

  public broadcastToSession(sessionId: string, message: AnyMessage) {
    const session = this.getSession(sessionId);
    if (session && session.ws.readyState === 1) {
      session.ws.send(JSON.stringify(message));
    }
  }
}
