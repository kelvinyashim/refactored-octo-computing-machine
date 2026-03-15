"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.doctorCommand = doctorCommand;
const commander_1 = require("commander");
const flutter_sdk_detector_1 = require("../services/flutter/flutter_sdk_detector");
const network_detector_1 = require("../services/device/network_detector");
const port_finder_1 = require("../utils/port_finder");
const logger_1 = require("../utils/logger");
function doctorCommand() {
    const cmd = new commander_1.Command('doctor');
    cmd.description('Checks environment health for FlutterLink');
    cmd.action(async () => {
        console.log('\nFlutterLink Doctor — System Health Check\n');
        let warnings = 0;
        // 1. Flutter SDK
        const flutterEnv = (0, flutter_sdk_detector_1.checkFlutterSdk)();
        if (flutterEnv) {
            logger_1.Logger.success(`Flutter SDK (${flutterEnv.version} ${flutterEnv.channel})`);
        }
        else {
            logger_1.Logger.error(`Flutter SDK not found`);
            warnings++;
        }
        // 2. Node.js
        const nodeVersion = process.version;
        const major = parseInt(nodeVersion.replace('v', '').split('.')[0], 10);
        if (major >= 18) {
            logger_1.Logger.success(`Node.js (${nodeVersion})`);
        }
        else {
            logger_1.Logger.warn(`Node.js (${nodeVersion}) - >= v18 recommended`);
            warnings++;
        }
        // 3. Network
        const ip = (0, network_detector_1.detectNetworkInterface)();
        if (ip) {
            logger_1.Logger.success(`Network interface detected (${ip})`);
        }
        else {
            logger_1.Logger.error(`No valid network interfaces detected`);
            warnings++;
        }
        // 4. Port
        try {
            const port = await (0, port_finder_1.findAvailablePort)(5173);
            if (port === 5173) {
                logger_1.Logger.success(`Port 5173 is available`);
            }
            else {
                logger_1.Logger.success(`Port 5173 in use, fallback to ${port} available`);
            }
        }
        catch {
            logger_1.Logger.error(`No available ports found`);
            warnings++;
        }
        console.log(`\n${warnings > 0 ? `Finished with ${warnings} issues.` : 'All checks passed.'}\n`);
    });
    return cmd;
}
