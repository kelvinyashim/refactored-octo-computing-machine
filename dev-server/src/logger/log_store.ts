import { LogEventMsg } from '../websocket/message_types';

export class LogStore {
  private logs: LogEventMsg[] = [];
  private readonly maxCapacity = 500; // Ring buffer capacity

  public addLog(log: LogEventMsg) {
    if (this.logs.length >= this.maxCapacity) {
      this.logs.shift();
    }
    this.logs.push(log);
  }

  public getLogs(since?: string, limit: number = 100): LogEventMsg[] {
    let result = this.logs;
    if (since) {
      const sinceTime = new Date(since).getTime();
      result = result.filter(l => new Date(l.timestamp).getTime() > sinceTime);
    }
    return result.slice(-limit);
  }
}
