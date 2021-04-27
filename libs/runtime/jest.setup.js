import fetchMock, { enableFetchMocks } from 'jest-fetch-mock';
import { WebSocket } from 'mock-socket';

enableFetchMocks();
fetchMock.dontMock();

process.env.DECI_API_URL = 'http://localhost:3333';
process.env.DECI_AVERAGE_RETRY_INTERVAL_MS = 3000;
process.env.DECI_AVERAGE_RECONNECT_MS = 3000;

window.WebSocket = WebSocket;

