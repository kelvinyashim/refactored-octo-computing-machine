"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogStore = void 0;
class LogStore {
    logs = [];
    maxCapacity = 500; // Ring buffer capacity
    addLog(log) {
        if (this.logs.length >= this.maxCapacity) {
            this.logs.shift();
        }
        this.logs.push(log);
    }
    getLogs(since, limit = 100) {
        let result = this.logs;
        if (since) {
            const sinceTime = new Date(since).getTime();
            result = result.filter(l => new Date(l.timestamp).getTime() > sinceTime);
        }
        return result.slice(-limit);
    }
}
exports.LogStore = LogStore;
