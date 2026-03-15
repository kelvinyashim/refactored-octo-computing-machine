# VM Service Bridge Protocol

## Purpose
The VM Service Bridge safely exposes the local Flutter `vmServiceUri` to remote physical devices by acting as a WebSocket proxy. The app does not connect directly to the VM Service due to network security constraints and the need to augment/modify interactions (like broadcasting a hot reload to multiple devices).

## Flow
1. **Local VM Start**: `flutter run --machine` starts and outputs a `vmServiceUri`.
2. **Bridge Connection**: The Dev Server connects to the `vmServiceUri` locally.
3. **Event Subscription**: The Dev Server subscribes to VM streams: `Isolate`, `Debug`, `Stderr`, `Stdout`, `Extension`.
4. **Device Connection**: A device connects and retrieves its proxy endpoint from the `device_ack` message payload (`vmServiceProxy`).
5. **Proxying**: The runtime app uses the `vmServiceProxy` via its normal `vm_client.dart` just like it would connect to a local VM.
6. **Custom Hooks**: Before proxying hot reload requests, the dev server records the start time and monitors the response to broadcast `reload_complete` to all other connected devices simultaneously.

## RPC Methods used by FlutterLink
- `ext.flutter.hotReload`: Used for fast injection of dart source changes.
- `ext.flutter.hotRestart`: Used to cleanly reboot the App's execution graph.

## Error Handling
If the Flutter Engine dies, the VM Service connection will close. The Bridge must signal `server_shutdown` or attempt to reconnect if `flutter run` is being restarted automatically.
