/* eslint-disable import/no-extraneous-dependencies */
import { WebSocket } from 'mock-socket';
import process from 'process';

const { enableMocks } = require('jest-fetch-mock');
enableMocks();
const fetch = require('isomorphic-fetch');

global.WebSocket = WebSocket;
global.fetch = fetch;
