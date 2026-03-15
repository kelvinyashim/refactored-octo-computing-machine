export interface BaseMessage {
  type: string;
  timestamp: string;
  sessionId: string;
}

// Device -> Server
export interface DeviceConnectMsg extends BaseMessage {
  type: 'device_connect';
  deviceId: string;
  platform: 'ios' | 'android';
  runtimeVersion: string;
  osVersion: string;
  screenSize?: string;
}

export interface ReloadRequestMsg extends BaseMessage {
  type: 'reload_request';
  requestId: string;
  mode: 'hot' | 'restart' | 'full';
}

export interface HeartbeatMsg extends BaseMessage {
  type: 'heartbeat';
}

export interface LogEventMsg extends BaseMessage {
  type: 'log_event';
  level: 'verbose' | 'debug' | 'info' | 'warning' | 'error';
  message: string;
  source: 'device' | 'flutter';
}

// Server -> Device
export interface DeviceAckMsg extends BaseMessage {
  type: 'device_ack';
  project: string;
  vmServiceProxy: string;
  serverVersion: string;
}

export interface ReloadCompleteMsg extends BaseMessage {
  type: 'reload_complete';
  requestId: string;
  duration: number;
  reloadedFiles: number;
}

export interface ReloadFailedMsg extends BaseMessage {
  type: 'reload_failed';
  requestId: string;
  error: string;
}

export interface LogBroadcastMsg extends BaseMessage {
  type: 'log_broadcast';
  level: 'verbose' | 'debug' | 'info' | 'warning' | 'error';
  message: string;
  source: 'flutter' | 'server';
}

export interface ServerShutdownMsg extends BaseMessage {
  type: 'server_shutdown';
  reason: string;
}

export type AnyMessage =
  | DeviceConnectMsg
  | ReloadRequestMsg
  | HeartbeatMsg
  | LogEventMsg
  | DeviceAckMsg
  | ReloadCompleteMsg
  | ReloadFailedMsg
  | LogBroadcastMsg
  | ServerShutdownMsg;
