import 'package:flutter/material.dart';
import 'app_state.dart';

class RuntimeManager extends ChangeNotifier {
  AppStatus _status = AppStatus.idle;
  ConnectionInfo? _connectionInfo;
  String? _errorMessage;
  String? _sessionId;

  AppStatus get status => _status;
  ConnectionInfo? get connectionInfo => _connectionInfo;
  String? get errorMessage => _errorMessage;
  String? get sessionId => _sessionId;

  void setStatus(AppStatus status) {
    _status = status;
    notifyListeners();
  }

  void setConnectionInfo(ConnectionInfo info) {
    _connectionInfo = info;
    notifyListeners();
  }

  void setSessionId(String id) {
    _sessionId = id;
    notifyListeners();
  }

  void setError(String? message) {
    _errorMessage = message;
    if (message != null) {
      _status = AppStatus.error;
    }
    notifyListeners();
  }

  void reset() {
    _status = AppStatus.idle;
    _connectionInfo = null;
    _errorMessage = null;
    _sessionId = null;
    notifyListeners();
  }
}
