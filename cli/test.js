try {
  console.log('Testing chalk require...');
  const chalk = require('chalk');
  console.log('Chalk works:', chalk.green('YES'));
} catch (e) {
  console.error('FAILED TO REQUIRE CHALK');
  console.error(e);
}
