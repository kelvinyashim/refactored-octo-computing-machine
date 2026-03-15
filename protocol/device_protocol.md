# FlutterLink Device Pairing Protocol

## 1. Overview
The Device Pairing Protocol governs how a FlutterLink Runtime App on a physical device discovers, authenticates, and establishes a persistent connection with a FlutterLink Dev Server running on a developer's machine.

## 2. Connection Flow

1. **CLI Launch**: The developer runs `flutterlink dev` on their machine. The CLI determines the local IP address and an available port, starts the Dev Server, and prints a QR code.
2. **QR Code Payload**: The QR code encodes a URL like `http://<LAN_IP>:<PORT>/connect?v=<VERSION>&project=<PROJECT_NAME>`.
3. **App Scan**: The developer opens the FlutterLink Runtime App and scans the QR code.
4. **App Initialization**: The Runtime App extracts the IP, Port, Version, and Project Name from the schema.
5. **WebSocket Handshake**: The Runtime App connects to `ws://<LAN_IP>:<PORT>/dev`.
6. **Device Registration**: The Runtime App immediately sends a `device_connect` message over the WebSocket.
7. **Server Acknowledgment**: The Dev Server verifies compatibility and responds with a `device_ack` message, supplying a unique `sessionId`.
8. **App Ready**: The Runtime App transitions to the "Connected" state and waits for app commands or logs mapping.

## 3. Disconnection & Reconnection

- **Heartbeat**: The device sends a `heartbeat` message every 15 seconds. If the Dev Server does not receive a heartbeat for 30 seconds, it cleans up the session.
- **Auto Reconnect**: Should the WebSocket drop, the Runtime App employs exponential backoff to reconnect: 1s, 2s, 4s, up to max 30s. If the CLI exits intentionally, a `server_shutdown` message will stop auto-reconnection and return the app to the QR scanner screen.
