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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevServerLauncher = void 0;
const child_process_1 = require("child_process");
const path = __importStar(require("path"));
const logger_1 = require("../../utils/logger");
class DevServerLauncher {
    process;
    async start(port, host, vmUri) {
        logger_1.Logger.step(`Launching Dev Server on ${host}:${port}...`);
        return new Promise((resolve, reject) => {
            // Assuming dev-server is compiled and available in ../dev-server/dist/index.js relative to monorepo root
            const serverPath = path.resolve(__dirname, '../../../../dev-server/dist/index.js');
            this.process = (0, child_process_1.spawn)('node', [serverPath], {
                env: {
                    ...process.env,
                    FLUTTERLINK_PORT: port.toString(),
                    FLUTTERLINK_HOST: host,
                    FLUTTERLINK_VM_URI: vmUri
                },
                stdio: 'pipe' // Pipe output for potential debugging
            });
            this.process.stdout?.on('data', (data) => {
                const msg = data.toString();
                // Look for the "Ready" log from dev-server over stdout
                if (msg.includes('[DevServer] Ready')) {
                    logger_1.Logger.success('Dev Server is healthy & running.');
                    resolve();
                }
            });
            this.process.stderr?.on('data', (data) => {
                // We log errors from dev server silently or verbose unless needed
            });
            this.process.on('error', (err) => {
                logger_1.Logger.error('Failed to start Dev Server', err);
                reject(err);
            });
            // Timeout fallback
            setTimeout(() => {
                reject(new Error('Dev Server launch timed out (10s)'));
            }, 10000);
        });
    }
    stop() {
        this.process?.kill();
    }
}
exports.DevServerLauncher = DevServerLauncher;
