"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logger = void 0;
const chalk_1 = __importDefault(require("chalk"));
class Logger {
    static info(msg) {
        console.log(chalk_1.default.blue('ℹ') + ' ' + msg);
    }
    static success(msg) {
        console.log(chalk_1.default.green('✔') + ' ' + msg);
    }
    static warn(msg) {
        console.warn(chalk_1.default.yellow('⚠') + ' ' + chalk_1.default.yellow(msg));
    }
    static error(msg, err) {
        console.error(chalk_1.default.red('✖') + ' ' + chalk_1.default.red(msg));
        if (err) {
            console.error(chalk_1.default.red(err instanceof Error ? err.stack : String(err)));
        }
    }
    static step(msg) {
        console.log(chalk_1.default.cyan('→') + ' ' + chalk_1.default.bold(msg));
    }
    static deviceLog(level, message, source) {
        const prefix = source === 'flutter' ? chalk_1.default.cyan('[Flutter]') : chalk_1.default.magenta('[Device]');
        switch (level) {
            case 'error':
                console.log(`${prefix} ${chalk_1.default.red(message)}`);
                break;
            case 'warning':
                console.log(`${prefix} ${chalk_1.default.yellow(message)}`);
                break;
            case 'debug':
            case 'verbose':
                console.log(`${prefix} ${chalk_1.default.gray(message)}`);
                break;
            default:
                console.log(`${prefix} ${message}`);
        }
    }
}
exports.Logger = Logger;
