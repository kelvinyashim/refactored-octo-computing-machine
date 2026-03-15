"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    // Returns WebSocket upgrade instructions.
    // In production, might generate a transient token here if needed.
    res.json({
        status: 'ready_for_ws',
        message: 'Connect to /dev endpoint via WebSocket',
        supportedProtocols: ['flutterlink-v1']
    });
});
exports.default = router;
