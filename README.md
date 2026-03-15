# FlutterLink 🚀

**The Expo of Flutter.**

FlutterLink is a production-grade, open-source developer toolchain that allows you to wirelessly run, hot reload, and debug Flutter applications on physical devices with **zero USB cables**, emulators, or modifications to the Flutter SDK.

## ✨ Features

- **Wireless Dev Loop**: Run your apps on physical hardware over Wi-Fi.
- **Instant Hot Reload/Restart**: Fast feedback cycles without terminal context switching.
- **Zero Configuration**: No need to fiddle with USB debugging or local network IPs manually.
- **Interactive CLI**: Manage devices and triggers directly from your terminal.

## 🏗️ Architecture

FlutterLink consists of three core components:

1.  **CLI (`/cli`)**: The command-line interface developers use to start the dev session.
2.  **Dev Server (`/dev-server`)**: A high-performance bridge that coordinates communication between the CLI and the device.
3.  **Runtime App (`/runtime-app`)**: A companion Flutter app that you install on your testing device to "host" your project code dynamically.

## 🚀 Getting Started

To get started with FlutterLink, please refer to our [Detailed Setup Guide](docs/dev_workflow.md).

1.  **Install Global CLI**: `npm install -g flutterlink` (Coming Soon)
2.  **Install Runtime App**: Build and run `/runtime-app` on your physical device.
3.  **Run your project**: `flutterlink dev` inside your Flutter project directory.

## 🤝 Contributing

We love contributors! Please see [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
