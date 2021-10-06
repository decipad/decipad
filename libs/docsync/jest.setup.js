const process = require('process');

process.on('unhandledRejection', (reason) => {
  console.log('REJECTION', reason);
});
