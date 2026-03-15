"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startDevServer = startDevServer;
const http_server_1 = require("./http/http_server");
const ws_server_1 = require("./websocket/ws_server");
const message_router_1 = require("./websocket/message_router");
const device_store_1 = require("./device_manager/device_store");
const heartbeat_monitor_1 = require("./device_manager/heartbeat_monitor");
const vm_connection_1 = require("./vm_bridge/vm_connection");
const vm_proxy_1 = require("./vm_bridge/vm_proxy");
const reload_forwarder_1 = require("./vm_bridge/reload_forwarder");
async function startDevServer(port, host, vmUri) {
    console.log(`[DevServer] Starting on ${host}:${port}`);
    const deviceStore = new device_store_1.DeviceStore();
    const heartbeatMonitor = new heartbeat_monitor_1.HeartbeatMonitor(deviceStore);
    const vmConnection = new vm_connection_1.VmConnection(vmUri);
    const reloadForwarder = new reload_forwarder_1.ReloadForwarder(vmConnection, deviceStore);
    const vmProxy = new vm_proxy_1.VmProxy(vmConnection);
    const messageRouter = new message_router_1.MessageRouter(deviceStore);
    const httpServer = new http_server_1.HttpServer();
    const wsServer = new ws_server_1.WsServer(deviceStore, messageRouter);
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
    }
    catch (e) {
        console.error(`[DevServer] Failed to start:`, e);
        process.exit(1);
    }
}
// Support direct execution for isolated testing
if (require.main === module) {
    const PORT = parseInt(process.env.FLUTTERLINK_PORT || '5173', 10);
    const HOST = process.env.FLUTTERLINK_HOST || '0.0.0.0';
    const VM_URI = process.env.FLUTTERLINK_VM_URI || 'ws://127.0.0.1:12345/ws';
    startDevServer(PORT, HOST, VM_URI);
}
