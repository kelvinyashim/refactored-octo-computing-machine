import { VmConnection } from './vm_connection';
import { DeviceStore } from '../device_manager/device_store';
import { ReloadCompleteMsg, ReloadFailedMsg } from '../websocket/message_types';

export class ReloadForwarder {
  private reloadInFlight = false;
  private currentRequestId?: string;

  constructor(
    private vmConnection: VmConnection,
    private store: DeviceStore
  ) {}

  public triggerReload(requestId: string, mode: 'hot' | 'restart') {
    if (this.reloadInFlight) return;
    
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

  private completeReload() {
    if (!this.reloadInFlight || !this.currentRequestId) return;

    this.reloadInFlight = false;
    
    const msg: ReloadCompleteMsg = {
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
