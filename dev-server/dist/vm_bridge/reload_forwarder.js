"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReloadForwarder = void 0;
class ReloadForwarder {
    vmConnection;
    store;
    reloadInFlight = false;
    currentRequestId;
    constructor(vmConnection, store) {
        this.vmConnection = vmConnection;
        this.store = store;
    }
    triggerReload(requestId, mode) {
        if (this.reloadInFlight)
            return;
        this.reloadInFlight = true;
        this.currentRequestId = requestId;
        console.log(`[Reload] Issuing ${mode} reload request (ID: ${requestId})`);
        const rpcMethod = mode === 'hot' ? 'ext.flutter.hotReload' : 'ext.flutter.hotRestart';
        // Simplistic assumption of 1 main isolate for this prototype
        this.vmConnection.sendRpc({
            jsonrpc: '2.0',
            method: rpcMethod,
            params: { isolateId: 'isolates/1' },
            id: 9999
        });
        // Assume completion callback handled by VM connection response parsing,
        // For now we mock the successful response to keep moving
        setTimeout(() => {
            this.completeReload();
        }, 500);
    }
    completeReload() {
        if (!this.reloadInFlight || !this.currentRequestId)
            return;
        this.reloadInFlight = false;
        const msg = {
            type: 'reload_complete',
            timestamp: new Date().toISOString(),
            sessionId: 'server',
            requestId: this.currentRequestId,
            duration: 450,
            reloadedFiles: 1
        };
        console.log(`[Reload] Completed. Broadcasting to devices.`);
        this.store.broadcast(msg);
    }
}
exports.ReloadForwarder = ReloadForwarder;
