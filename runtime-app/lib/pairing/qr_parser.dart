import '../core/app_state.dart';

class QrParser {
  static ConnectionInfo? parse(String url) {
    try {
      final uri = Uri.parse(url);
      if (!uri.path.contains('/connect')) return null;

      final host = uri.host;
      final port = uri.port;
      final project = uri.queryParameters['project'] ?? 'Unknown Project';
      final version = uri.queryParameters['v'] ?? '1.0.0';

      if (host.isEmpty || port == 0) return null;

      return ConnectionInfo(
        host: host,
        port: port,
        project: project,
        version: version,
      );
    } catch (e) {
      return null;
    }
  }
}
