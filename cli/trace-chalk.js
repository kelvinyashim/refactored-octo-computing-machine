try {
  console.log('Requiring chalk...');
  const chalk = require('chalk');
  console.log('Chalk version:', require('chalk/package.json').version);
  console.log('Chalk test:', chalk.blue('Hello World'));
  
  console.log('Testing internal require paths...');
  const logger = require('./dist/utils/logger');
  logger.Logger.success('Logger works!');
} catch (e) {
  console.error('Error details:');
  console.error('Message:', e.message);
  console.error('Code:', e.code);
  console.error('Stack:', e.stack);
}
