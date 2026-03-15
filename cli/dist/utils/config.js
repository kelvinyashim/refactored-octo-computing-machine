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
exports.loadConfig = loadConfig;
exports.writeConfig = writeConfig;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const logger_1 = require("./logger");
const DEFAULT_CONFIG = {
    port: 5173,
    host: 'auto',
    watchPaths: ['lib', 'assets'],
    reloadDebounce: 300,
    logLevel: 'info',
    qr: { size: 'large', showUrl: true },
    devices: { heartbeatInterval: 15000, heartbeatTimeout: 30000, maxConnected: 10 },
    vm: { reconnectAttempts: 5, reconnectDelay: 2000 }
};
function loadConfig(projectRoot) {
    const configPath = path.join(projectRoot, 'flutterlink.config.json');
    if (!fs.existsSync(configPath)) {
        return { ...DEFAULT_CONFIG };
    }
    try {
        const raw = fs.readFileSync(configPath, 'utf8');
        const parsed = JSON.parse(raw);
        return { ...DEFAULT_CONFIG, ...parsed };
    }
    catch (err) {
        logger_1.Logger.warn('Failed to parse flutterlink.config.json. Using defaults.');
        return { ...DEFAULT_CONFIG };
    }
}
function writeConfig(projectRoot) {
    const configPath = path.join(projectRoot, 'flutterlink.config.json');
    fs.writeFileSync(configPath, JSON.stringify(DEFAULT_CONFIG, null, 2));
}
