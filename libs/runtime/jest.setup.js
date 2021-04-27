import { enableFetchMocks } from 'jest-fetch-mock';
import { WebSocket } from 'mock-socket';

enableFetchMocks();
window.WebSocket = WebSocket;
