import { VmServiceClient } from './vm_service_client';
import { Logger } from '../../utils/logger';

export class VmReloadHandler {
  private reloadInProgress = false;

  constructor(private client: VmServiceClient) {}

  public async hotReload() {
    if (this.reloadInProgress) return;
    this.reloadInProgress = true;

    try {
      Logger.info('Triggering hot reload...');
      
      // For a proper implementation we'd first query getVM, then get main Isolate ID.
      // We will perform a multi-device broadcast via dev-server in the future,
      // but here we just trigger the command. We rely on the local flutter daemon for actual file compilation.
      const result = await this.client.sendRpc('ext.flutter.hotReload', { isolateId: 'isolates/1' });
      
      if (result) {
        Logger.success('Hot reload complete.');
      }
    } catch (err: any) {
      Logger.error('Hot reload failed', err.message);
    } finally {
      this.reloadInProgress = false;
    }
  }

  public async hotRestart() {
    if (this.reloadInProgress) return;
    this.reloadInProgress = true;

    try {
      Logger.info('Triggering hot restart...');
      await this.client.sendRpc('ext.flutter.hotRestart', { isolateId: 'isolates/1' });
      Logger.success('Hot restart complete.');
    } catch (err: any) {
      Logger.error('Hot restart failed', err.message);
    } finally {
      this.reloadInProgress = false;
    }
  }
}
