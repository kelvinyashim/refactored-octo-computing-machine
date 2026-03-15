import 'package:web_socket_channel/web_socket_channel.dart';
import 'dart:convert';

class VmClient {
  WebSocketChannel? _channel;
  final String proxyUrl;

  VmClient(this.proxyUrl);

  Future<void> connect() async {
    _channel = WebSocketChannel.connect(Uri.parse(proxyUrl));
  }

  void sendRpc(String method, Map<String, dynamic> params) {
    if (_channel != null) {
      _channel!.sink.add(jsonEncode({
        'jsonrpc': '2.0',
        'method': method,
        'params': params,
        'id': DateTime.now().millisecondsSinceEpoch,
      }));
    }
  }

  void disconnect() {
    _channel?.sink.close();
    _channel = null;
  }
}
