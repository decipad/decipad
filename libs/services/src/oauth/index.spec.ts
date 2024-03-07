import fetchMock from 'jest-fetch-mock';
import * as oauth from './index';

beforeAll(() => {
  fetchMock.enableMocks();
});

afterAll(() => {
  fetchMock.disableMocks();
});

describe('Access Token request', () => {
  it('Throws if response is invalid', async () => {
    fetchMock.mockResponseOnce(JSON.stringify({ not: 'good', data: true }));

    await expect(() =>
      oauth.getAccessToken('notion', { code: 'mycode' })
    ).rejects.toThrow();
  });

  it('returns correct data if correctly formatted', async () => {
    fetchMock.mockResponseOnce(
      JSON.stringify({
        access_token: 'my-token',
        bot_id: 'bot-id',
      })
    );

    await expect(
      oauth.getAccessToken('notion', { code: 'mycode' })
    ).resolves.toMatchObject({
      access_token: 'my-token',
      bot_id: 'bot-id',
    });
  });
});
