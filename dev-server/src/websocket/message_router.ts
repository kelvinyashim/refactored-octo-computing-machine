import { DeviceStore } from '../device_manager/device_store';
import { DeviceSession } from '../device_manager/device_session';
import {
  AnyMessage,
  DeviceConnectMsg,
  ReloadRequestMsg,
  HeartbeatMsg,
  LogEventMsg,
  DeviceAckMsg
} from './message_types';

export class MessageRouter {
  // In a real implementation we would likely inject a logger and VM bridge here,
  // but for the sake of structure we pass dependencies to handle routes.
  // We'll mock the vmServiceProxy for now, which normally comes from the VM Bridge.
  
  constructor(
    private store: DeviceStore,
    private host: string,
    private port: number
  ) {}

  public handleMessage(session: DeviceSession, message: AnyMessage) {
    if (message.type !== 'heartbeat') {
      console.log(`[WS] IN  | ${session.sessionId} | ${message.type}`);
    }

    switch (message.type) {
      case 'device_connect':
        this.handleDeviceConnect(session, message as DeviceConnectMsg);
        break;
      case 'heartbeat':
        this.handleHeartbeat(session, message as HeartbeatMsg);
        break;
      case 'reload_request':
        this.handleReloadRequest(session, message as ReloadRequestMsg);
        break;
      case 'log_event':
        this.handleLogEvent(session, message as LogEventMsg);
        break;
      default:
        console.warn(`[WS] Unhandled message type: ${message.type}`);
    }
  }

  private handleDeviceConnect(session: DeviceSession, msg: DeviceConnectMsg) {
    session.deviceId = msg.deviceId;
    session.platform = msg.platform;
    session.runtimeVersion = msg.runtimeVersion;
    session.status = 'active';

    const ack: DeviceAckMsg = {
      type: 'device_ack',
      timestamp: new Date().toISOString(),
      sessionId: session.sessionId,
      project: 'flutterlink_project', // TODO: Get from ProjectInfo
      vmServiceProxy: `ws://${this.host}:${this.port}/vm`,
      serverVersion: '1.0.0'
    };

    console.log(`[WS] Device connected: ${msg.deviceId} (${msg.platform})`);
    this.store.broadcastToSession(session.sessionId, ack);
  }

  private handleHeartbeat(session: DeviceSession, msg: HeartbeatMsg) {
    session.lastHeartbeat = Date.now();
  }

  private handleReloadRequest(session: DeviceSession, msg: ReloadRequestMsg) {
    console.log(`[HotReload] Device ${session.deviceId} requested ${msg.mode} reload.`);
    // TODO: Forward to VM Bridge
  }

  private handleLogEvent(session: DeviceSession, msg: LogEventMsg) {
    // TODO: Send to LogStore
  }
}
