"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VmReloadHandler = void 0;
const logger_1 = require("../../utils/logger");
class VmReloadHandler {
    client;
    reloadInProgress = false;
    constructor(client) {
        this.client = client;
    }
    async hotReload() {
        if (this.reloadInProgress)
            return;
        this.reloadInProgress = true;
        try {
            logger_1.Logger.info('Triggering hot reload...');
            // For a proper implementation we'd first query getVM, then get main Isolate ID.
            // We will perform a multi-device broadcast via dev-server in the future,
            // but here we just trigger the command. We rely on the local flutter daemon for actual file compilation.
            const result = await this.client.sendRpc('ext.flutter.hotReload', { isolateId: 'isolates/1' });
            if (result) {
                logger_1.Logger.success('Hot reload complete.');
            }
        }
        catch (err) {
            logger_1.Logger.error('Hot reload failed', err.message);
        }
        finally {
            this.reloadInProgress = false;
        }
    }
    async hotRestart() {
        if (this.reloadInProgress)
            return;
        this.reloadInProgress = true;
        try {
            logger_1.Logger.info('Triggering hot restart...');
            await this.client.sendRpc('ext.flutter.hotRestart', { isolateId: 'isolates/1' });
            logger_1.Logger.success('Hot restart complete.');
        }
        catch (err) {
            logger_1.Logger.error('Hot restart failed', err.message);
        }
        finally {
            this.reloadInProgress = false;
        }
    }
}
exports.VmReloadHandler = VmReloadHandler;
