# Developer Workflow

## Setup
FlutterLink radically simplifies testing on physical devices.

### Prerequisites
- Node.js >= 18
- Flutter SDK >= 3.0

### 1. Global Installation
```bash
npm install -g flutterlink
```

### 2. Runtime App Installation
Install the companion app on your testing devices (iOS or Android). You can build it from source natively, or download pre-compiled artifacts.
```bash
cd flutterlink/runtime-app
flutter install
```

### 3. Usage
Navigate to your Flutter project directory and run:

```bash
cd my_flutter_app
flutterlink dev
```

The CLI will spin up a Dev Server, attach to your local Flutter engine, and generate a QR code in your terminal.

Open the FlutterLink Runtime App on your physical device, scan the QR code in your terminal, and your device will instantly load your Flutter application over your local Wi-Fi. No cables needed!

### 4. Interactive Terminal
While running, you have CLI commands available:
- Press `r` to trigger a manual Hot Reload.
- Press `R` to trigger a Hot Restart.
- Press `d` to view currently attached devices.
- Press `q` to gracefully quit the server and detach all devices.
