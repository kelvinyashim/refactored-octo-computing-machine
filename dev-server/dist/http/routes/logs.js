"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    const since = req.query.since ? String(req.query.since) : undefined;
    const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 100;
    // TODO: Fetch from Log Store
    res.json({
        logs: [],
        nextCursor: null
    });
});
exports.default = router;
