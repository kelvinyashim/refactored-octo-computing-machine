"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpServer = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const health_1 = __importDefault(require("./routes/health"));
const connect_1 = __importDefault(require("./routes/connect"));
const devices_1 = __importDefault(require("./routes/devices"));
const logs_1 = __importDefault(require("./routes/logs"));
class HttpServer {
    app;
    server;
    constructor() {
        this.app = (0, express_1.default)();
        this.setupMiddlewares();
        this.setupRoutes();
    }
    setupMiddlewares() {
        this.app.use((0, cors_1.default)());
        this.app.use(express_1.default.json());
    }
    setupRoutes() {
        this.app.use('/health', health_1.default);
        this.app.use('/connect', connect_1.default);
        this.app.use('/devices', devices_1.default);
        this.app.use('/logs', logs_1.default);
    }
    listen(port, host) {
        return new Promise((resolve, reject) => {
            try {
                this.server = this.app.listen(port, host, () => {
                    resolve(this.server);
                });
            }
            catch (err) {
                reject(err);
            }
        });
    }
    close() {
        return new Promise((resolve, reject) => {
            if (!this.server) {
                resolve();
                return;
            }
            this.server.close((err) => {
                if (err)
                    reject(err);
                else
                    resolve();
            });
        });
    }
}
exports.HttpServer = HttpServer;
