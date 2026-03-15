"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
// We will inject dependencies via app.locals or singletons later.
// For now, we mock the dynamic values that will be provided by other modules.
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    // In a full implementation, uptime, devices count, etc. would come from system managers
    const mockHealth = {
        status: 'ok',
        uptime: Math.floor(process.uptime()),
        connectedDevices: 0, // TODO: replace with actual count from Device Manager
        project: 'flutterlink_project', // TODO: replace with actual project name
        flutterlinkVersion: '1.0.0'
    };
    res.json(mockHealth);
});
exports.default = router;
