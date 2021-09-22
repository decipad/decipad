/* eslint-disable import/no-extraneous-dependencies */
import fetchMock, { enableFetchMocks } from 'jest-fetch-mock';
import { WebSocket } from 'mock-socket';

enableFetchMocks();
fetchMock.dontMock();

process.env.DECI_API_URL = 'http://localhost:3333';
process.env.DECI_MAX_RETRY_INTERVAL_MS = 3000;
process.env.DECI_MAX_RECONNECT_MS = 3000;
process.env.DECI_SEND_CHANGES_DEBOUNCE_MS = 1;
process.env.DECI_DEBOUNCE_PROCESS_SLATE_OPS = 1;

global.WebSocket = WebSocket;

const originalSetItem = global.Storage.prototype.setItem;
global.Storage.prototype.setItem = function setItem(key, value) {
  originalSetItem.call(this, key, value);
  global.dispatchEvent(new global.StorageEvent('storage', { key }));
};
const originalRemoveItem = global.Storage.prototype.removeItem;
global.Storage.prototype.removeItem = function removeItem(key) {
  originalRemoveItem.call(this, key);
  global.dispatchEvent(new global.StorageEvent('storage', { key }));
};
