"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceRegistry = void 0;
class DeviceRegistry {
    connectedDevices = new Map();
    register(deviceInfo) {
        this.connectedDevices.set(deviceInfo.deviceId, deviceInfo);
    }
    unregister(deviceId) {
        this.connectedDevices.delete(deviceId);
    }
    getDevices() {
        return Array.from(this.connectedDevices.values());
    }
    printDevices() {
        console.log('\n--- Connected Devices ---');
        if (this.connectedDevices.size === 0) {
            console.log('No devices currently connected.');
        }
        else {
            this.connectedDevices.forEach((dev) => {
                console.log(`- ${dev.deviceId} (${dev.platform})`);
            });
        }
        console.log('-------------------------\n');
    }
}
exports.DeviceRegistry = DeviceRegistry;
