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
exports.detectNetworkInterface = detectNetworkInterface;
const os = __importStar(require("os"));
const logger_1 = require("../../utils/logger");
function detectNetworkInterface() {
    const interfaces = os.networkInterfaces();
    const validIps = [];
    for (const name of Object.keys(interfaces)) {
        const iface = interfaces[name];
        if (!iface)
            continue;
        for (const alias of iface) {
            if (alias.family === 'IPv4' &&
                !alias.internal &&
                // Basic filter for virtual interfaces
                !name.toLowerCase().includes('veth') &&
                !name.toLowerCase().includes('docker') &&
                !name.toLowerCase().includes('vmware') &&
                !name.toLowerCase().includes('wsl')) {
                validIps.push(alias.address);
            }
        }
    }
    if (validIps.length === 0) {
        return null;
    }
    // TODO: Add prompt if length > 1
    if (validIps.length > 1) {
        logger_1.Logger.warn(`Multiple network interfaces detected. Auto-selecting primary: ${validIps[0]}`);
    }
    return validIps[0];
}
