"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateQr = generateQr;
const qrcode_terminal_1 = __importDefault(require("qrcode-terminal"));
function generateQr(url, small = false) {
    qrcode_terminal_1.default.generate(url, { small }, (asciiArt) => {
        console.log('\n' + asciiArt + '\n');
        console.log(`Scan this QR code with the FlutterLink Runtime App`);
        console.log(`Or manually connect to: ${url}\n`);
    });
}
