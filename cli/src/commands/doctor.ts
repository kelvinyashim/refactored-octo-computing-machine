import { Command } from 'commander';
import { checkFlutterSdk } from '../services/flutter/flutter_sdk_detector';
import { detectNetworkInterface } from '../services/device/network_detector';
import { findAvailablePort } from '../utils/port_finder';
import { Logger } from '../utils/logger';

export function doctorCommand() {
  const cmd = new Command('doctor');
  cmd.description('Checks environment health for FlutterLink');
  
  cmd.action(async () => {
    console.log('\nFlutterLink Doctor — System Health Check\n');
    let warnings = 0;

    // 1. Flutter SDK
    const flutterEnv = checkFlutterSdk();
    if (flutterEnv) {
      Logger.success(`Flutter SDK (${flutterEnv.version} ${flutterEnv.channel})`);
    } else {
      Logger.error(`Flutter SDK not found`);
      warnings++;
    }

    // 2. Node.js
    const nodeVersion = process.version;
    const major = parseInt(nodeVersion.replace('v', '').split('.')[0], 10);
    if (major >= 18) {
      Logger.success(`Node.js (${nodeVersion})`);
    } else {
      Logger.warn(`Node.js (${nodeVersion}) - >= v18 recommended`);
      warnings++;
    }

    // 3. Network
    const ip = detectNetworkInterface();
    if (ip) {
      Logger.success(`Network interface detected (${ip})`);
    } else {
      Logger.error(`No valid network interfaces detected`);
      warnings++;
    }

    // 4. Port
    try {
      const port = await findAvailablePort(5173);
      if (port === 5173) {
        Logger.success(`Port 5173 is available`);
      } else {
        Logger.success(`Port 5173 in use, fallback to ${port} available`);
      }
    } catch {
      Logger.error(`No available ports found`);
      warnings++;
    }

    console.log(`\n${warnings > 0 ? `Finished with ${warnings} issues.` : 'All checks passed.'}\n`);
  });

  return cmd;
}
