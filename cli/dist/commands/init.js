"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initCommand = initCommand;
const commander_1 = require("commander");
const config_1 = require("../utils/config");
const logger_1 = require("../utils/logger");
function initCommand() {
    const cmd = new commander_1.Command('init');
    cmd.description('Scaffolds flutterlink.config.json in project root');
    cmd.action(() => {
        try {
            (0, config_1.writeConfig)(process.cwd());
            logger_1.Logger.success('Created flutterlink.config.json in project root.');
        }
        catch (e) {
            logger_1.Logger.error('Failed to initialize config', e.message);
        }
    });
    return cmd;
}
