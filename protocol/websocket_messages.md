# WebSocket Message definitions

All messages must contain a base payload:
```json
{
  "type": "string",
  "timestamp": "ISO8601",
  "sessionId": "string"
}
```

## Device -> Server

### `device_connect`
```json
{
  "type": "device_connect",
  "deviceId": "string",
  "platform": "ios | android",
  "runtimeVersion": "string",
  "osVersion": "string",
  "screenSize": "string"
}
```

### `reload_request`
```json
{
  "type": "reload_request",
  "requestId": "uuid-v4",
  "mode": "hot | restart | full"
}
```

### `heartbeat`
```json
{
  "type": "heartbeat"
}
```

### `log_event`
```json
{
  "type": "log_event",
  "level": "verbose | debug | info | warning | error",
  "message": "string",
  "source": "device"
}
```

## Server -> Device

### `device_ack`
```json
{
  "type": "device_ack",
  "sessionId": "string",
  "project": "string",
  "vmServiceProxy": "string",
  "serverVersion": "string"
}
```

### `reload_complete`
```json
{
  "type": "reload_complete",
  "requestId": "uuid-v4",
  "duration": "number",
  "reloadedFiles": "number"
}
```

### `reload_failed`
```json
{
  "type": "reload_failed",
  "requestId": "uuid-v4",
  "error": "string"
}
```

### `log_broadcast`
```json
{
  "type": "log_broadcast",
  "level": "verbose | debug | info | warning | error",
  "message": "string",
  "source": "flutter | server",
  "timestamp": "ISO8601"
}
```

### `server_shutdown`
```json
{
  "type": "server_shutdown",
  "reason": "string"
}
```

## Adding New Message Types
To add new features, define the type in `flutterlink/dev-server/src/websocket/message_types.ts` and handle it in `message_router.ts`. Increment the protocol version in `flutterlink.config.json` if it's a breaking change.
