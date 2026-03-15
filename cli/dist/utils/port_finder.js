"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.findAvailablePort = findAvailablePort;
const portfinder_1 = __importDefault(require("portfinder"));
const logger_1 = require("./logger");
async function findAvailablePort(preferredPort) {
    portfinder_1.default.basePort = preferredPort;
    try {
        const port = await portfinder_1.default.getPortPromise();
        if (port !== preferredPort) {
            logger_1.Logger.warn(`Port ${preferredPort} is in use. Trying ${port}...`);
        }
        return port;
    }
    catch (err) {
        throw new Error(`Could not find an available port starting from ${preferredPort}.`);
    }
}
