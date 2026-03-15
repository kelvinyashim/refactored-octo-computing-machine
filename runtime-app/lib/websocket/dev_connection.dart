import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:web_socket_channel/web_socket_channel.dart';
import '../core/app_state.dart';
import '../core/runtime_manager.dart';
import 'message_handler.dart';

class DevConnection {
  final RuntimeManager _manager;
  WebSocketChannel? _channel;
  StreamSubscription? _subscription;
  Timer? _heartbeatTimer;

  DevConnection(this._manager);

  Future<void> connect(ConnectionInfo info) async {
    _manager.setStatus(AppStatus.connecting);
    _manager.setConnectionInfo(info);

    try {
      final wsUri = Uri.parse(info.wsUrl);
      _channel = WebSocketChannel.connect(wsUri);

      _subscription = _channel!.stream.listen(
        (data) => _handleData(data),
        onDone: () => _handleDisconnect(),
        onError: (err) => _handleError(err),
      );

      // Send initial connect message
      _sendConnect(info);
      _startHeartbeat();
    } catch (e) {
      _manager.setError('Failed to connect: $e');
    }
  }

  void _sendConnect(ConnectionInfo info) {
    final msg = {
      'type': 'device_connect',
      'timestamp': DateTime.now().toIso8601String(),
      'sessionId': '',
      'deviceId': 'device_${Platform.localHostname}',
      'platform': Platform.isIOS ? 'ios' : 'android',
      'runtimeVersion': '1.0.0',
      'osVersion': Platform.operatingSystemVersion,
    };
    send(msg);
  }

  void _startHeartbeat() {
    _heartbeatTimer?.cancel();
    _heartbeatTimer = Timer.periodic(const Duration(seconds: 15), (timer) {
      send({
        'type': 'heartbeat',
        'timestamp': DateTime.now().toIso8601String(),
        'sessionId': _manager.sessionId ?? '',
      });
    });
  }

  void _handleData(dynamic data) {
    try {
      final json = jsonDecode(data as String);
      MessageHandler.handle(_manager, json, this);
    } catch (e) {
      print('Error parsing message: $e');
    }
  }

  void _handleDisconnect() {
    _cleanup();
    _manager.setStatus(AppStatus.disconnected);
  }

  void _handleError(dynamic err) {
    _cleanup();
    _manager.setError('Connection error: $err');
  }

  void _cleanup() {
    _subscription?.cancel();
    _heartbeatTimer?.cancel();
    _channel = null;
  }

  void send(Map<String, dynamic> msg) {
    if (_channel != null) {
      _channel!.sink.add(jsonEncode(msg));
    }
  }

  void disconnect() {
    _cleanup();
    _manager.setStatus(AppStatus.idle);
  }
}
