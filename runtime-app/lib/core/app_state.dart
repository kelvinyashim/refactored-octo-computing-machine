enum AppStatus {
  idle,
  pairing,
  connecting,
  connected,
  running,
  disconnected,
  error
}

class ConnectionInfo {
  final String host;
  final int port;
  final String project;
  final String version;

  ConnectionInfo({
    required this.host,
    required this.port,
    required this.project,
    required this.version,
  });

  String get wsUrl => 'ws://$host:$port/dev';
  String get httpUrl => 'http://$host:$port';
}
