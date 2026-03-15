import { Command } from 'commander';
import { writeConfig } from '../utils/config';
import { Logger } from '../utils/logger';

export function initCommand() {
  const cmd = new Command('init');
  cmd.description('Scaffolds flutterlink.config.json in project root');
  
  cmd.action(() => {
    try {
      writeConfig(process.cwd());
      Logger.success('Created flutterlink.config.json in project root.');
    } catch (e: any) {
      Logger.error('Failed to initialize config', e.message);
    }
  });

  return cmd;
}
