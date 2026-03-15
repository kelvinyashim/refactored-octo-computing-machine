import { DeviceStore } from '../device_manager/device_store';
import { LogEventMsg, LogBroadcastMsg } from '../websocket/message_types';

export class LogBroadcaster {
  constructor(private store: DeviceStore) {}

  public broadcast(log: LogEventMsg) {
    const msg: LogBroadcastMsg = {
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
