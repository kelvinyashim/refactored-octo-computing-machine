import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/runtime_manager.dart';
import '../core/app_state.dart';
import '../websocket/dev_connection.dart';

class ManualConnectScreen extends StatefulWidget {
  const ManualConnectScreen({super.key});

  @override
  State<ManualConnectScreen> createState() => _ManualConnectScreenState();
}

class _ManualConnectScreenState extends State<ManualConnectScreen> {
  final _hostController = TextEditingController();
  final _portController = TextEditingController(text: '5173');

  void _onConnect() {
    final host = _hostController.text.trim();
    final port = int.tryParse(_portController.text.trim()) ?? 5173;

    if (host.isEmpty) return;

    final info = ConnectionInfo(
      host: host,
      port: port,
      project: 'Manual Connect',
      version: '1.0.0',
    );

    final connection = Provider.of<DevConnection>(context, listen: false);
    connection.connect(info);
    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Manual Connection')),
      body: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          children: [
            TextField(
              controller: _hostController,
              decoration: const InputDecoration(labelText: 'Host (IP Address)'),
              keyboardType: TextInputType.number,
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _portController,
              decoration: const InputDecoration(labelText: 'Port'),
              keyboardType: TextInputType.number,
            ),
            const SizedBox(height: 32),
            ElevatedButton(
              onPressed: _onConnect,
              child: const Text('Connect'),
            )
          ],
        ),
      ),
    );
  }
}
