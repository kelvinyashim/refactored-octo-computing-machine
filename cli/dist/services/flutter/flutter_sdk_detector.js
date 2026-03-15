"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkFlutterSdk = checkFlutterSdk;
const child_process_1 = require("child_process");
function checkFlutterSdk() {
    try {
        const output = (0, child_process_1.execSync)('flutter --version', { encoding: 'utf8', stdio: 'pipe' });
        // Example output:
        // Flutter 3.19.0 • channel stable • https://github.com/flutter/flutter.git
        // Framework • revision ... 
        const versionMatch = output.match(/Flutter\s+([\d\.]+)/);
        const channelMatch = output.match(/channel\s+([a-zA-Z]+)/);
        if (versionMatch) {
            return {
                version: versionMatch[1],
                channel: channelMatch ? channelMatch[1] : 'unknown'
            };
        }
        return null;
    }
    catch (err) {
        return null;
    }
}
