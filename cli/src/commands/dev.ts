import { Command } from 'commander';
import * as path from 'path';
import * as fs from 'fs';
import chokidar from 'chokidar';
import * as readline from 'readline';

import { loadConfig } from '../utils/config';
import { Logger } from '../utils/logger';
import { handleError, assertProjectRoot } from '../utils/error_handler';
import { checkFlutterSdk } from '../services/flutter/flutter_sdk_detector';
import { detectNetworkInterface } from '../services/device/network_detector';
import { findAvailablePort } from '../utils/port_finder';
import { DevServerLauncher } from '../services/server/dev_server_launcher';
import { FlutterRunner } from '../services/flutter/flutter_runner';
import { VmServiceClient } from '../services/vm/vm_service_client';
import { VmReloadHandler } from '../services/vm/vm_reload_handler';
import { buildConnectionUrl } from '../services/qr/connection_url_builder';
import { generateQr } from '../services/qr/qr_generator';

export function devCommand() {
  const cmd = new Command('dev');
  cmd.description('Start the FlutterLink development server and workflow');

  cmd.action(async () => {
    try {
      // Step 1: Validate Environment
      Logger.step('Validating environment...');
      const projectRoot = process.cwd();
      const hasPubspec = fs.existsSync(path.join(projectRoot, 'pubspec.yaml'));
      const hasMainDart = fs.existsSync(path.join(projectRoot, 'lib', 'main.dart'));
      assertProjectRoot(hasPubspec, hasMainDart);

      const flutterEnv = checkFlutterSdk();
      if (!flutterEnv) {
        handleError('Flutter SDK not found. Install from flutter.dev and add to PATH.');
      }
      
      const nodeMajor = parseInt(process.version.replace('v', '').split('.')[0], 10);
      if (nodeMajor < 18) {
        handleError(`Node.js v18+ required. Found ${process.version}.`);
      }

      // Step 2: Load Config
      const config = loadConfig(projectRoot);
      const projectPubspec = fs.readFileSync(path.join(projectRoot, 'pubspec.yaml'), 'utf8');
      const projectNameMatch = projectPubspec.match(/^name:\s*(.+)$/m);
      const projectName = projectNameMatch ? projectNameMatch[1].trim() : 'flutterlink_app';

      // Step 3: Network Detection
      let lanIp = config.host;
      if (lanIp === 'auto') {
        const detectedIp = detectNetworkInterface();
        if (!detectedIp) {
          handleError('Could not detect a valid LAN IP address for QR connection.');
        }
        lanIp = detectedIp!;
      }

      // Step 4: Port Resolution
      const port = await findAvailablePort(config.port);

      // Step 5 & 6: Start Flutter Background Process -> Needs VM Service URI first to start DevServer
      // We start Flutter, wait for VM URI, then start Dev Server
      const flutterRunner = new FlutterRunner();
      
      let devServerLauncher: DevServerLauncher;
      let vmClient: VmServiceClient;
      let reloadHandler: VmReloadHandler;

      flutterRunner.on('vmServiceUri', async (vmUri: string) => {
        try {
          // Dev Server Launch
          devServerLauncher = new DevServerLauncher();
          await devServerLauncher.start(port, lanIp as string, vmUri);

          // Connect direct VM client for Hot Reloads
          vmClient = new VmServiceClient(vmUri);
          await vmClient.connect();
          reloadHandler = new VmReloadHandler(vmClient);
          
          // Generate QR
          const url = buildConnectionUrl(lanIp as string, port, projectName, '1.0.0');
          generateQr(url, config.qr.size === 'small');

          // Setup File Watching
          Logger.step(`Watching ${config.watchPaths.join(', ')} for changes...`);
          const watcher = chokidar.watch(config.watchPaths.map(p => path.join(projectRoot, p)), {
            ignored: /(^|[\/\\])\../,
            persistent: true
          });

          let timeout: NodeJS.Timeout;
          watcher.on('change', (changedPath) => {
            if (changedPath.endsWith('.dart')) {
              clearTimeout(timeout);
              timeout = setTimeout(() => {
                Logger.info(`File changed: ${path.basename(changedPath)}`);
                reloadHandler?.hotReload();
              }, config.reloadDebounce);
            }
          });

          // Interactive terminal
          setupInteractiveTerminal(reloadHandler, flutterRunner, devServerLauncher);
        } catch (e: any) {
          handleError('Failed during startup orchestration', e);
        }
      });

      flutterRunner.on('stop', () => {
        Logger.warn('Flutter app stopped. Shutting down...');
        devServerLauncher?.stop();
        process.exit(0);
      });

      flutterRunner.run();

    } catch (e: any) {
      handleError(e.message);
    }
  });

  return cmd;
}

function setupInteractiveTerminal(reloadHandler: VmReloadHandler, runner: FlutterRunner, serverLauncher: DevServerLauncher) {
  readline.emitKeypressEvents(process.stdin);
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
  }

  process.stdin.on('keypress', (chunk, key) => {
    if (key && key.ctrl && key.name === 'c') {
      Logger.info('Graceful shutdown initiated...');
      runner.stop();
      serverLauncher.stop();
      process.exit(0);
    }
    if (key.name === 'r' && !key.shift) {
      reloadHandler.hotReload();
    } else if (key.name === 'r' && key.shift) {
      reloadHandler.hotRestart();
    } else if (key.name === 'q') {
      Logger.info('Graceful shutdown initiated...');
      runner.stop();
      serverLauncher.stop();
      process.exit(0);
    } else if (key.name === 'd') {
      // Execute local equivalent of `flutterlink devices` or just call info log
      Logger.info('Run `flutterlink devices` in another terminal to see connected devices.');
    }
  });

  console.log('--- Interactive Terminal ---');
  console.log('Press "r" to hot reload, "R" to hot restart, "q" to quit.');
}
