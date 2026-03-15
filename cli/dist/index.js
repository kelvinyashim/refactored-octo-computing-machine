#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const init_1 = require("./commands/init");
const dev_1 = require("./commands/dev");
const devices_1 = require("./commands/devices");
const logs_1 = require("./commands/logs");
const doctor_1 = require("./commands/doctor");
const program = new commander_1.Command();
program
    .name('flutterlink')
    .description('Production-grade developer toolchain for Flutter physical devices')
    .version('1.0.0');
program.addCommand((0, init_1.initCommand)());
program.addCommand((0, dev_1.devCommand)());
program.addCommand((0, devices_1.devicesCommand)());
program.addCommand((0, logs_1.logsCommand)());
program.addCommand((0, doctor_1.doctorCommand)());
program.parse();
