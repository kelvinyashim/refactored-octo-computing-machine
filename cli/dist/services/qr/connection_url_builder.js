"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildConnectionUrl = buildConnectionUrl;
function buildConnectionUrl(host, port, project, version) {
    // e.g. http://192.168.1.10:5173/connect?project=foo&v=1.0.0
    return `http://${host}:${port}/connect?project=${encodeURIComponent(project)}&v=${encodeURIComponent(version)}`;
}
