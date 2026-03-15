# FlutterLink Architecture

## System Overview

FlutterLink consists of three primary elements that work together to provide a fast, wireless hot-reload experience.
1. The **FlutterLink CLI**
2. The **FlutterLink Dev Server** (which can be conceptually grouped with the CLI, but acts as a networking hub)
3. The **FlutterLink Runtime App**

```mermaid
graph TD
    CLI(FlutterLink CLI)
    DevServer(Dev Server)
    FlutterRun([flutter run --machine])
    Runtime(Runtime App)
    Device(Physical Device)

    Developer -- runs --> CLI
    CLI -- starts --> DevServer
    CLI -- runs --> FlutterRun
    FlutterRun -- provides VM Uri --> CLI
    CLI -- passes VM Uri --> DevServer
    DevServer -- WebSocket Proxy --> FlutterRun
    Device -- scans QR --> Runtime
    Runtime -- WebSocket --> DevServer
    DevServer -- forwards reloads --> Runtime
```

## Data Flow
- **Initial Connection**: 
  - `dev-server` launches and listens on an HTTP port.
  - `cli` prints QR code.
  - `runtime-app` scans QR code to get LAN IP and port.
  - `runtime-app` upgrades HTTP connection to WebSocket (`/dev`).
  - Device session is established.
- **Hot Reload**:
  - `cli` watches for file changes using `chokidar`.
  - On change detected (with debounce), `cli` calls `ext.flutter.hotReload` via the Dev Server VM bridge.
  - `dev-server` broadcasts `reload_request` to all devices.
  - Devices display reload spinners.
  - `dev-server` observes `hotReload` success, broadcasts `reload_complete`.
  - Devices remove spinners.
- **Log Streaming**:
  - `cli` receives `app.log` from `flutter run --machine`.
  - `cli` relays it to `dev-server` (or if `dev-server` is connected to VM Service directly, it gets it from the VM `Stdout`/`Stderr` streams).
  - `dev-server` stores in circular buffer and broadcasts `log_broadcast` to connected devices.
  - `runtime-app` receives `log_broadcast` and updates Log Viewer UI.
