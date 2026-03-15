"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.devCommand = devCommand;
const commander_1 = require("commander");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const chokidar_1 = __importDefault(require("chokidar"));
const readline = __importStar(require("readline"));
const config_1 = require("../utils/config");
const logger_1 = require("../utils/logger");
const error_handler_1 = require("../utils/error_handler");
const flutter_sdk_detector_1 = require("../services/flutter/flutter_sdk_detector");
const network_detector_1 = require("../services/device/network_detector");
const port_finder_1 = require("../utils/port_finder");
const dev_server_launcher_1 = require("../services/server/dev_server_launcher");
const flutter_runner_1 = require("../services/flutter/flutter_runner");
const vm_service_client_1 = require("../services/vm/vm_service_client");
const vm_reload_handler_1 = require("../services/vm/vm_reload_handler");
const connection_url_builder_1 = require("../services/qr/connection_url_builder");
const qr_generator_1 = require("../services/qr/qr_generator");
function devCommand() {
    const cmd = new commander_1.Command('dev');
    cmd.description('Start the FlutterLink development server and workflow');
    cmd.action(async () => {
        try {
            // Step 1: Validate Environment
            logger_1.Logger.step('Validating environment...');
            const projectRoot = process.cwd();
            const hasPubspec = fs.existsSync(path.join(projectRoot, 'pubspec.yaml'));
            const hasMainDart = fs.existsSync(path.join(projectRoot, 'lib', 'main.dart'));
            (0, error_handler_1.assertProjectRoot)(hasPubspec, hasMainDart);
            const flutterEnv = (0, flutter_sdk_detector_1.checkFlutterSdk)();
            if (!flutterEnv) {
                (0, error_handler_1.handleError)('Flutter SDK not found. Install from flutter.dev and add to PATH.');
            }
            const nodeMajor = parseInt(process.version.replace('v', '').split('.')[0], 10);
            if (nodeMajor < 18) {
                (0, error_handler_1.handleError)(`Node.js v18+ required. Found ${process.version}.`);
            }
            // Step 2: Load Config
            const config = (0, config_1.loadConfig)(projectRoot);
            const projectPubspec = fs.readFileSync(path.join(projectRoot, 'pubspec.yaml'), 'utf8');
            const projectNameMatch = projectPubspec.match(/^name:\s*(.+)$/m);
            const projectName = projectNameMatch ? projectNameMatch[1].trim() : 'flutterlink_app';
            // Step 3: Network Detection
            let lanIp = config.host;
            if (lanIp === 'auto') {
                const detectedIp = (0, network_detector_1.detectNetworkInterface)();
                if (!detectedIp) {
                    (0, error_handler_1.handleError)('Could not detect a valid LAN IP address for QR connection.');
                }
                lanIp = detectedIp;
            }
            // Step 4: Port Resolution
            const port = await (0, port_finder_1.findAvailablePort)(config.port);
            // Step 5 & 6: Start Flutter Background Process -> Needs VM Service URI first to start DevServer
            // We start Flutter, wait for VM URI, then start Dev Server
            const flutterRunner = new flutter_runner_1.FlutterRunner();
            let devServerLauncher;
            let vmClient;
            let reloadHandler;
            flutterRunner.on('vmServiceUri', async (vmUri) => {
                try {
                    // Dev Server Launch
                    devServerLauncher = new dev_server_launcher_1.DevServerLauncher();
                    await devServerLauncher.start(port, lanIp, vmUri);
                    // Connect direct VM client for Hot Reloads
                    vmClient = new vm_service_client_1.VmServiceClient(vmUri);
                    await vmClient.connect();
                    reloadHandler = new vm_reload_handler_1.VmReloadHandler(vmClient);
                    // Generate QR
                    const url = (0, connection_url_builder_1.buildConnectionUrl)(lanIp, port, projectName, '1.0.0');
                    (0, qr_generator_1.generateQr)(url, config.qr.size === 'small');
                    // Setup File Watching
                    logger_1.Logger.step(`Watching ${config.watchPaths.join(', ')} for changes...`);
                    const watcher = chokidar_1.default.watch(config.watchPaths.map(p => path.join(projectRoot, p)), {
                        ignored: /(^|[\/\\])\../,
                        persistent: true
                    });
                    let timeout;
                    watcher.on('change', (changedPath) => {
                        if (changedPath.endsWith('.dart')) {
                            clearTimeout(timeout);
                            timeout = setTimeout(() => {
                                logger_1.Logger.info(`File changed: ${path.basename(changedPath)}`);
                                reloadHandler?.hotReload();
                            }, config.reloadDebounce);
                        }
                    });
                    // Interactive terminal
                    setupInteractiveTerminal(reloadHandler, flutterRunner, devServerLauncher);
                }
                catch (e) {
                    (0, error_handler_1.handleError)('Failed during startup orchestration', e);
                }
            });
            flutterRunner.on('stop', () => {
                logger_1.Logger.warn('Flutter app stopped. Shutting down...');
                devServerLauncher?.stop();
                process.exit(0);
            });
            flutterRunner.run();
        }
        catch (e) {
            (0, error_handler_1.handleError)(e.message);
        }
    });
    return cmd;
}
function setupInteractiveTerminal(reloadHandler, runner, serverLauncher) {
    readline.emitKeypressEvents(process.stdin);
    if (process.stdin.isTTY) {
        process.stdin.setRawMode(true);
    }
    process.stdin.on('keypress', (chunk, key) => {
        if (key && key.ctrl && key.name === 'c') {
            logger_1.Logger.info('Graceful shutdown initiated...');
            runner.stop();
            serverLauncher.stop();
            process.exit(0);
        }
        if (key.name === 'r' && !key.shift) {
            reloadHandler.hotReload();
        }
        else if (key.name === 'r' && key.shift) {
            reloadHandler.hotRestart();
        }
        else if (key.name === 'q') {
            logger_1.Logger.info('Graceful shutdown initiated...');
            runner.stop();
            serverLauncher.stop();
            process.exit(0);
        }
        else if (key.name === 'd') {
            // Execute local equivalent of `flutterlink devices` or just call info log
            logger_1.Logger.info('Run `flutterlink devices` in another terminal to see connected devices.');
        }
    });
    console.log('--- Interactive Terminal ---');
    console.log('Press "r" to hot reload, "R" to hot restart, "q" to quit.');
}
