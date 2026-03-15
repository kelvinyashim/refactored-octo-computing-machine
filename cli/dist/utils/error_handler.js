"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleError = handleError;
exports.assertProjectRoot = assertProjectRoot;
const logger_1 = require("./logger");
function handleError(message, err) {
    logger_1.Logger.error(message, err);
    process.exit(1);
}
function assertProjectRoot(hasPubspec, hasMainDart) {
    if (!hasPubspec || !hasMainDart) {
        handleError('Not a valid Flutter project. Ensure pubspec.yaml and lib/main.dart exist in the current directory.');
    }
}
