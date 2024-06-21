import 'vitest-fetch-mock';
import { beforeEach, describe, it, expect } from 'vitest';
import { createWorker } from './createWorker';
import { SubscribeParams } from '../types';

describe('LiveConnect Worker', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  it('should be able to import a CSV', () => {
    fetchMock.mockIf('https://decipad.com', async () => {
      return {
        status: 200,
        headers: { 'Content-Type': 'text/csv' },
        body: 'a,b,c\n1,2,3\n4,5,6',
      };
    });
    const worker = createWorker();
    const subscribeParams: SubscribeParams = {
      url: 'https://decipad.com',
      source: 'csv',
      columnTypeCoercions: [],
    };
    return new Promise<void>((resolve, reject) => {
      worker.subscribe(subscribeParams, (error, params, response) => {
        try {
          expect(error).toBeUndefined();
          if (response.loading) {
            return;
          }
          expect(params).toEqual(subscribeParams);
          expect(response).toEqual({ result: 'imported' });
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    });
  });
});
