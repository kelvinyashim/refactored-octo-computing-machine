"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FlutterRunner = void 0;
const child_process_1 = require("child_process");
const events_1 = require("events");
const flutter_output_parser_1 = require("./flutter_output_parser");
const logger_1 = require("../../utils/logger");
class FlutterRunner extends events_1.EventEmitter {
    process;
    parser;
    constructor() {
        super();
        this.parser = new flutter_output_parser_1.FlutterOutputParser();
        this.setupParser();
    }
    run() {
        logger_1.Logger.step('Starting Flutter daemon...');
        this.process = (0, child_process_1.spawn)('flutter', ['run', '--machine', '--debug', '--verbose'], {
            stdio: ['pipe', 'pipe', 'pipe'],
            shell: process.platform === 'win32'
        });
        this.process.stdout?.on('data', (data) => {
            this.parser.parseChunk(data);
        });
        this.process.stderr?.on('data', (data) => {
            // Stderr is usually not JSON
            logger_1.Logger.deviceLog('error', data.toString().trim(), 'flutter');
        });
        this.process.on('close', (code) => {
            this.emit('close', code);
        });
    }
    stop() {
        if (this.process) {
            this.process.kill();
        }
    }
    sendInput(char) {
        if (this.process?.stdin) {
            this.process.stdin.write(char);
        }
    }
    setupParser() {
        this.parser.on('event', (evt) => {
            switch (evt.event) {
                case 'app.start':
                    logger_1.Logger.info('App is starting...');
                    break;
                case 'app.started':
                    logger_1.Logger.success('App is running.');
                    break;
                case 'app.progress':
                    logger_1.Logger.info(`Progress: ${evt.params?.message || ''}`);
                    break;
                case 'app.debugPort':
                    const uri = evt.params?.wsUri;
                    if (uri) {
                        this.emit('vmServiceUri', uri);
                    }
                    break;
                case 'app.log':
                case 'daemon.log':
                    const logMsg = evt.params?.log || evt.params?.message || '';
                    if (logMsg) {
                        logger_1.Logger.deviceLog('info', logMsg.trim(), 'flutter');
                        this.emit('log', { level: 'info', message: logMsg.trim(), source: 'flutter' });
                    }
                    break;
                case 'app.stop':
                    this.emit('stop');
                    break;
            }
        });
        this.parser.on('plain', (line) => {
            if (line.trim()) {
                logger_1.Logger.deviceLog('verbose', line.trim(), 'flutter');
            }
        });
    }
}
exports.FlutterRunner = FlutterRunner;
