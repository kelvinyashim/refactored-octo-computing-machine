import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import { FlutterOutputParser } from './flutter_output_parser';
import { Logger } from '../../utils/logger';

export class FlutterRunner extends EventEmitter {
  private process?: ChildProcess;
  private parser: FlutterOutputParser;

  constructor() {
    super();
    this.parser = new FlutterOutputParser();
    this.setupParser();
  }

  public run() {
    Logger.step('Starting Flutter daemon...');
    this.process = spawn('flutter', ['run', '--machine', '--debug', '--verbose'], {
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: process.platform === 'win32'
    });

    this.process.stdout?.on('data', (data) => {
      this.parser.parseChunk(data);
    });

    this.process.stderr?.on('data', (data) => {
      // Stderr is usually not JSON
      Logger.deviceLog('error', data.toString().trim(), 'flutter');
    });

    this.process.on('close', (code) => {
      this.emit('close', code);
    });
  }

  public stop() {
    if (this.process) {
      this.process.kill();
    }
  }

  public sendInput(char: string) {
    if (this.process?.stdin) {
      this.process.stdin.write(char);
    }
  }

  private setupParser() {
    this.parser.on('event', (evt) => {
      switch (evt.event) {
        case 'app.start':
          Logger.info('App is starting...');
          break;
        case 'app.started':
          Logger.success('App is running.');
          break;
        case 'app.progress':
          Logger.info(`Progress: ${evt.params?.message || ''}`);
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
            Logger.deviceLog('info', logMsg.trim(), 'flutter');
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
        Logger.deviceLog('verbose', line.trim(), 'flutter');
      }
    });
  }
}
