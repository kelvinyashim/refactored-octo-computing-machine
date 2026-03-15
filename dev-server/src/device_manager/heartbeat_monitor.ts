import { DeviceStore } from './device_store';

export class HeartbeatMonitor {
  private intervalId?: NodeJS.Timeout;
  private readonly checkIntervalMs = 15000;
  private readonly timeoutMs = 30000;

  constructor(private store: DeviceStore) {}

  public start() {
    this.stop();
    this.intervalId = setInterval(() => this.checkHeartbeats(), this.checkIntervalMs);
  }

  public stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
  }

  private checkHeartbeats() {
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
