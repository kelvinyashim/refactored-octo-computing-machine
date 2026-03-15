export class DeviceRegistry {
  private connectedDevices = new Map<string, any>();

  public register(deviceInfo: any) {
    this.connectedDevices.set(deviceInfo.deviceId, deviceInfo);
  }

  public unregister(deviceId: string) {
    this.connectedDevices.delete(deviceId);
  }

  public getDevices() {
    return Array.from(this.connectedDevices.values());
  }

  public printDevices() {
    console.log('\n--- Connected Devices ---');
    if (this.connectedDevices.size === 0) {
      console.log('No devices currently connected.');
    } else {
      this.connectedDevices.forEach((dev) => {
        console.log(`- ${dev.deviceId} (${dev.platform})`);
      });
    }
    console.log('-------------------------\n');
  }
}
