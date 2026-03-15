#!/usr/bin/env node

import { Command } from 'commander';
import { initCommand } from './commands/init';
import { devCommand } from './commands/dev';
import { devicesCommand } from './commands/devices';
import { logsCommand } from './commands/logs';
import { doctorCommand } from './commands/doctor';

const program = new Command();

program
  .name('flutterlink')
  .description('Production-grade developer toolchain for Flutter physical devices')
  .version('1.0.0');

program.addCommand(initCommand());
program.addCommand(devCommand());
program.addCommand(devicesCommand());
program.addCommand(logsCommand());
program.addCommand(doctorCommand());

program.parse();
