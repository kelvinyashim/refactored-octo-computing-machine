import chalk from 'chalk';

export class Logger {
  static info(msg: string) {
    console.log(chalk.blue('ℹ') + ' ' + msg);
  }

  static success(msg: string) {
    console.log(chalk.green('✔') + ' ' + msg);
  }

  static warn(msg: string) {
    console.warn(chalk.yellow('⚠') + ' ' + chalk.yellow(msg));
  }

  static error(msg: string, err?: any) {
    console.error(chalk.red('✖') + ' ' + chalk.red(msg));
    if (err) {
      console.error(chalk.red(err instanceof Error ? err.stack : String(err)));
    }
  }

  static step(msg: string) {
    console.log(chalk.cyan('→') + ' ' + chalk.bold(msg));
  }

  static deviceLog(level: string, message: string, source: string) {
    const prefix = source === 'flutter' ? chalk.cyan('[Flutter]') : chalk.magenta('[Device]');
    
    switch (level) {
      case 'error':
        console.log(`${prefix} ${chalk.red(message)}`);
        break;
      case 'warning':
        console.log(`${prefix} ${chalk.yellow(message)}`);
        break;
      case 'debug':
      case 'verbose':
        console.log(`${prefix} ${chalk.gray(message)}`);
        break;
      default:
        console.log(`${prefix} ${message}`);
    }
  }
}
