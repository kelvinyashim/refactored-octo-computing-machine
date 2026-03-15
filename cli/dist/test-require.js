try {
  console.log('Testing commander...');
  require('commander');
  console.log('Testing chalk...');
  require('chalk');
  console.log('Testing ./commands/init...');
  require('./commands/init');
  console.log('Success!');
} catch (e) {
  console.error('Failed!');
  console.error(e);
}
