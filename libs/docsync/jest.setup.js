require('isomorphic-fetch');
// eslint-disable-next-line import/no-extraneous-dependencies
const WebSocket = require('ws');

global.WebSocket = WebSocket;

process.chdir(__dirname);
