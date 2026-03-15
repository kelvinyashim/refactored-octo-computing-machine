import '../core/runtime_manager.dart';
import '../core/app_state.dart';
import 'dev_connection.dart';

class MessageHandler {
  static void handle(RuntimeManager manager, Map<String, dynamic> msg, DevConnection connection) {
    final type = msg['type'];

    switch (type) {
      case 'device_ack':
        manager.setSessionId(msg['sessionId']);
        manager.setStatus(AppStatus.connected);
        break;
      
      case 'reload_complete':
        // Trigger UI feedback
        break;

      case 'server_shutdown':
        manager.setError('Server closed: ${msg['reason']}');
        connection.disconnect();
        break;
      
      case 'log_broadcast':
        // Forward to in-app log viewer
        break;
    }
  }
}
