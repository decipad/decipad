/* eslint-disable import/no-extraneous-dependencies */
const WebSocket = require('ws');
require('jest-fetch-mock').enableMocks();

global.WebSocket = WebSocket;

process.chdir(__dirname);
