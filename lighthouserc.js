var path = require('path');

var BASE_URL = process.env.LHCI_SERVER_BASE_URL;
var url = function (url) {
  return BASE_URL + url;
};

var urlsToScan = [
  '/',
  '/playground',
  '/w/5d0d7b7f-8e9f-4b9f-b8f8-f8f8b9f8b9f8',
  '/n/fd0d7b7f-8e9f-4b9f-b8f8-f8f8b9f8b9f8?secret=secret',
];

module.exports = {
  ci: {
    collect: {
      url: urlsToScan.map(url),
      startServerCommand: 'echo ready && cat -n', // lolserver
      puppeteerScript: path.join(
        '.',
        'scripts',
        'puppeteer-populate-playground.js'
      ),
    },
    upload: {
      target: 'temporary-public-storage',
    },
    assert: {
      preset: 'lighthouse:recommended',
    },
  },
};
