import { EventEmitter } from 'events';

export class FlutterOutputParser extends EventEmitter {
  private buffer = '';

  public parseChunk(chunk: Buffer | string) {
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
        } else {
          this.emit('json', parsed);
        }
      } catch (e) {
        // Partial JSON or garbage
        this.emit('plain', line);
      }
    }
  }
}
