import chalk from 'chalk';

export class Logger {
  static info(msg: string) {
    console.log(chalk.blueBright('  ℹ ') + chalk.white(msg));
  }

  static success(msg: string) {
    console.log(chalk.greenBright('  ✔ ') + chalk.white(msg));
  }

  static warn(msg: string) {
    console.warn(chalk.yellowBright('  ⚠ ') + chalk.yellow(msg));
  }

  static error(msg: string, err?: any) {
    console.error('\n' + chalk.bgRed.white.bold(' ERROR ') + ' ' + chalk.red(msg));
    if (err) {
      console.error(chalk.red(err instanceof Error ? err.stack : String(err)));
    }
  }

  static step(msg: string) {
    console.log('\n' + chalk.cyan.bold('⚡ ') + chalk.cyan(msg));
  }

  static divider() {
    console.log(chalk.gray('─'.repeat(50)));
  }

  static deviceLog(level: string, message: string, source: string) {
    const time = new Date().toLocaleTimeString('en-GB', { hour12: false });
    const timestamp = chalk.gray(`[${time}]`);
    const prefix = source === 'flutter' 
      ? chalk.cyan.bold('flutter ') 
      : chalk.magenta.bold('device  ');
    
    let coloredMsg = message;
    switch (level) {
      case 'error': coloredMsg = chalk.red(message); break;
      case 'warning': coloredMsg = chalk.yellow(message); break;
      case 'debug': 
      case 'verbose': coloredMsg = chalk.gray(message); break;
    }

    console.log(`${timestamp} ${prefix} ${coloredMsg}`);
  }
}
