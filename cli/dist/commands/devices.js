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
exports.devicesCommand = devicesCommand;
const commander_1 = require("commander");
const http = __importStar(require("http"));
const config_1 = require("../utils/config");
const logger_1 = require("../utils/logger");
function devicesCommand() {
    const cmd = new commander_1.Command('devices');
    cmd.description('Lists all currently connected runtime devices');
    cmd.action(() => {
        const config = (0, config_1.loadConfig)(process.cwd());
        const port = config.port || 5173;
        http.get(`http://localhost:${port}/devices`, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    console.log('\n--- Connected Devices ---');
                    if (parsed.devices && parsed.devices.length > 0) {
                        parsed.devices.forEach((d) => {
                            console.log(`- ${d.deviceId} (${d.platform}) - Status: ${d.status}`);
                        });
                    }
                    else {
                        console.log('No devices currently connected.');
                    }
                }
                catch (e) {
                    logger_1.Logger.error('Failed to parse response');
                }
            });
        }).on('error', (err) => {
            logger_1.Logger.error(`Could not connect to Dev Server on port ${port}. Is it running?`);
        });
    });
    return cmd;
}
