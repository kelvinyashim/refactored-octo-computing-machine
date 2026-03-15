import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/runtime_manager.dart';
import 'core/app_state.dart';
import 'websocket/dev_connection.dart';
import 'pairing/qr_scanner_screen.dart';
import 'launcher/app_launcher.dart';
import 'logger/device_logger.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => RuntimeManager()),
        ProxyProvider<RuntimeManager, DevConnection>(
          update: (_, manager, __) => DevConnection(manager),
        ),
      ],
      child: const FlutterLinkApp(),
    ),
  );
}

class FlutterLinkApp extends StatefulWidget {
  const FlutterLinkApp({super.key});

  @override
  State<FlutterLinkApp> createState() => _FlutterLinkAppState();
}

class _FlutterLinkAppState extends State<FlutterLinkApp> {
  @override
  void initState() {
    super.initState();
    final manager = Provider.of<RuntimeManager>(context, listen: false);
    final connection = Provider.of<DevConnection>(context, listen: false);
    DeviceLogger.initialize(manager, connection);
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'FlutterLink',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        primarySwatch: Colors.blue,
        useMaterial3: true,
      ),
      home: Consumer<RuntimeManager>(
        builder: (context, manager, _) {
          switch (manager.status) {
            case AppStatus.idle:
            case AppStatus.pairing:
            case AppStatus.disconnected:
              return const QrScannerScreen();
            case AppStatus.connecting:
              return const Scaffold(
                body: Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      CircularProgressIndicator(),
                      SizedBox(height: 16),
                      Text('Connecting to Dev Server...'),
                    ],
                  ),
                ),
              );
            case AppStatus.connected:
            case AppStatus.running:
              return const AppLauncher();
            case AppStatus.error:
              return Scaffold(
                body: Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24.0),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(Icons.error_outline, size: 64, color: Colors.orange),
                        const SizedBox(height: 16),
                        Text(manager.errorMessage ?? 'Analysis Error'),
                        const SizedBox(height: 24),
                        ElevatedButton(
                          onPressed: () => manager.reset(),
                          child: const Text('Try Again'),
                        ),
                      ],
                    ),
                  ),
                ),
              );
          }
        },
      ),
    );
  }
}
