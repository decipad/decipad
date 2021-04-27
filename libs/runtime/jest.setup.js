import { enableFetchMocks } from 'jest-fetch-mock';
import { WebSocket } from 'mock-socket';

process.env.DECI_API_URL = 'http://localhost:3333';
process.env.DECI_AVERAGE_RESEND_TRY_INTERVAL_MS = 3000;
process.env.DECI_AVERAGE_FETCH_TRY_INTERVAL_MS = 3000;

enableFetchMocks();
window.WebSocket = WebSocket;
