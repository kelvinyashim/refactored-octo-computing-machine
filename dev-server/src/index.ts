import { HttpServer } from './http/http_server';
import { WsServer } from './websocket/ws_server';
import { MessageRouter } from './websocket/message_router';
import { DeviceStore } from './device_manager/device_store';
import { HeartbeatMonitor } from './device_manager/heartbeat_monitor';
import { VmConnection } from './vm_bridge/vm_connection';
import { VmProxy } from './vm_bridge/vm_proxy';
import { ReloadForwarder } from './vm_bridge/reload_forwarder';

export async function startDevServer(port: number, host: string, vmUri: string, connectionUrl: string) {
  console.log(`[DevServer] Starting on ${host}:${port}`);

  const deviceStore = new DeviceStore();
  const heartbeatMonitor = new HeartbeatMonitor(deviceStore);
  
  const vmConnection = new VmConnection(vmUri);
  const reloadForwarder = new ReloadForwarder(vmConnection, deviceStore);
  const vmProxy = new VmProxy(vmConnection);

  const messageRouter = new MessageRouter(deviceStore, host, port);
  
  const httpServer = new HttpServer(deviceStore, reloadForwarder);
  const wsServer = new WsServer(deviceStore, messageRouter, connectionUrl);

  try {
    const serverParams = await httpServer.listen(port, host);
    wsServer.attach(serverParams);
    vmProxy.attach(serverParams);
    heartbeatMonitor.start();
    
    // Attempt VM connection
    await vmConnection.connect();

    console.log(`[DevServer] Ready and listening at http://${host}:${port}`);
    return {
      httpServer,
      wsServer,
      stop: async () => {
        heartbeatMonitor.stop();
        wsServer.close();
        await httpServer.close();
      }
    };
  } catch (e) {
    console.error(`[DevServer] Failed to start:`, e);
    process.exit(1);
  }
}

// Support direct execution for isolated testing
if (require.main === module) {
  const PORT = parseInt(process.env.FLUTTERLINK_PORT || '5173', 10);
  const HOST = process.env.FLUTTERLINK_HOST || '0.0.0.0';
  const VM_URI = process.env.FLUTTERLINK_VM_URI || 'ws://127.0.0.1:12345/ws';
  const CONNECTION_URL = process.env.FLUTTERLINK_CONNECTION_URL || 'flutterlink://connect';
  startDevServer(PORT, HOST, VM_URI, CONNECTION_URL);
}
