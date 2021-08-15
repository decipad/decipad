import fetch from 'jest-fetch-mock';
import { nanoid } from 'nanoid';
import { ExternalDataSource } from '@decipad/backendtypes';
import test from './sandbox';
import getDefined from './utils/get-defined';

test('external data source', (ctx) => {
  const { test: it } = ctx;
  let externalDataSource: ExternalDataSource | undefined;

  afterAll(() => {
    fetch.disableMocks();
  });

  beforeAll(async () => {
    const client = ctx.graphql.withAuth(await ctx.auth());

    const newDataSource = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            createExternalDataSource(
              dataSource: {
                name: "test data source 1"
                provider: testdatasource
                externalId: "external id"
              }
            ) {
              id
              dataPath
              authPath
              keys { id }
            }
          }
        `,
      })
    ).data.createExternalDataSource;

    expect(newDataSource).toMatchObject({
      id: expect.stringMatching(/.+/),
      dataPath: expect.stringMatching(/http:\/\/.+/),
      authPath: expect.stringMatching(/http:\/\/.+/),
      keys: [],
    });

    externalDataSource = newDataSource;
  });

  it('fetching one with no keys results in authn error', async () => {
    const fetchOptions = ctx.http.withAuthOptions((await ctx.auth()).token);
    const dataUrl = getDefined(externalDataSource).dataPath;
    const response = await global.fetch(dataUrl, fetchOptions);
    expect(response.ok).toBe(false);
    expect(response.status).toBe(401);
    expect(await response.text()).toMatch(/needs authentication/i);
  });

  it('client is able to do the oauth dance', async () => {
    let saveTokenUrl: string | null = null;
    const fetchWithAuthOptions = ctx.http.withAuthOptions(
      (await ctx.auth()).token
    );
    const authUrl = getDefined(externalDataSource).authPath;
    const response = await global.fetch(authUrl, {
      ...fetchWithAuthOptions,
      redirect: 'manual', // manual redirect because we're mocking auth provider
    });

    // expect a redirect
    expect(response.status).toBe(302);
    const redirectTo = response.headers.get('Location');
    expect(redirectTo).toMatch(
      /^https:\/\/foo\/testdatasource\/authorization\?.*$/
    );

    fetch.doMockIf(
      /^https:\/\/foo\/testdatasource\/authorization\?.*$/,
      async (req) => {
        expect(req.method).toBe('GET');
        const url = new URL(req.url);
        const params = url.searchParams;
        expect(params.get('scope')).toMatch(/^.+$/);
        expect(params.get('redirect_uri')).toMatch(
          /^http:\/\/localhost:[0-9]+\/api\/externaldatasources\/.+\/callback/
        );
        saveTokenUrl = params.get('redirect_uri');
        expect(params.get('client_id')).toMatch(/^.+$/);
        return {
          body: 'ok',
          headers: { ding: 'dang' },
          status: 201,
          statusText: 'text',
        };
      }
    );

    // simulate client-side redirect
    const authResponse = await fetch(getDefined(redirectTo));
    expect(authResponse.ok).toBe(true);

    const url = getDefined(saveTokenUrl, 'no save token url');
    const code = nanoid();
    const saveToken = new URL(`${url}?code=${code}`);
    const saveTokenResponse = await global.fetch(
      saveToken.toString(),
      fetchWithAuthOptions
    );
    expect(saveTokenResponse.ok).toBe(false); //  TODO: make this work on the backend
  });

  it.todo('fetching data works after having access token');
});
