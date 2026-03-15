"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FlutterOutputParser = void 0;
const events_1 = require("events");
class FlutterOutputParser extends events_1.EventEmitter {
    buffer = '';
    parseChunk(chunk) {
        this.buffer += chunk.toString('utf8');
        const lines = this.buffer.split('\n');
        this.buffer = lines.pop() || ''; // Keep incomplete line in buffer
        for (const line of lines) {
            if (!line.trim().startsWith('[{') && !line.trim().startsWith('{')) {
                // Not JSON, just plain output
                this.emit('plain', line);
                continue;
            }
            try {
                // Flutter machine output is array wrapped `[{...}]` usually
                let parsed = JSON.parse(line.trim());
                if (Array.isArray(parsed)) {
                    parsed = parsed[0];
                }
                if (parsed.event) {
                    this.emit('event', parsed);
                }
                else {
                    this.emit('json', parsed);
                }
            }
            catch (e) {
                // Partial JSON or garbage
                this.emit('plain', line);
            }
        }
    }
}
exports.FlutterOutputParser = FlutterOutputParser;
