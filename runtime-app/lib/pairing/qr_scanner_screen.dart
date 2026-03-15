import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:provider/provider.dart';
import '../core/runtime_manager.dart';
import '../core/app_state.dart';
import 'qr_parser.dart';
import '../websocket/dev_connection.dart';
import 'manual_connect_screen.dart';

class QrScannerScreen extends StatelessWidget {
  const QrScannerScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final manager = Provider.of<RuntimeManager>(context);
    final connection = Provider.of<DevConnection>(context, listen: false);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Connect to FlutterLink'),
        actions: [
          IconButton(
            icon: const Icon(Icons.keyboard),
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const ManualConnectScreen()),
            ),
          )
        ],
      ),
      body: MobileScanner(
        onDetect: (capture) {
          final List<Barcode> barcodes = capture.barcodes;
          for (final barcode in barcodes) {
            final String? code = barcode.rawValue;
            if (code != null) {
              final info = QrParser.parse(code);
              if (info != null) {
                connection.connect(info);
              }
            }
          }
        },
      ),
    );
  }
}
