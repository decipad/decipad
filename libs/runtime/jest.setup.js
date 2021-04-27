import { enableFetchMocks } from 'jest-fetch-mock';
import { WebSocket } from 'mock-socket';

process.env.DECI_API_URL = 'http://localhost:3333';

enableFetchMocks();
window.WebSocket = WebSocket;
