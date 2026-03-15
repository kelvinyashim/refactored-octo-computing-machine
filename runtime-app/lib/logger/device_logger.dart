import 'package:flutter/foundation.dart';
import '../websocket/dev_connection.dart';
import '../core/runtime_manager.dart';

class DeviceLogger {
  static void initialize(RuntimeManager manager, DevConnection connection) {
    debugPrint = (String? message, {int? wrapWidth}) {
      if (message != null) {
        // Log to local console still
        debugPrintThrottled(message, wrapWidth: wrapWidth);

        // Forward to dev server if session is active
        if (manager.sessionId != null) {
          connection.send({
            'type': 'log_event',
            'timestamp': DateTime.now().toIso8601String(),
            'sessionId': manager.sessionId!,
            'level': 'info',
            'message': message,
            'source': 'device',
          });
        }
      }
    };
  }
}
