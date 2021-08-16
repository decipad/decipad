import { createServer } from 'http';
import { nanoid } from 'nanoid';
import getPort from 'get-port';
import { ExternalDataSource } from '@decipad/backendtypes';
import test from './sandbox';
import getDefined from './utils/get-defined';

test('external data source', (ctx) => {
  const { test: it } = ctx;
  let externalDataSource: ExternalDataSource | undefined;
  let thirdPartyServer: ReturnType<typeof createServer> | undefined;
  let thirdPartyServerPort: number | undefined;
  let thirdPartyServerHandler: Parameters<typeof createServer>[1] | undefined;
  const thirdPartyServerProxy: Parameters<typeof createServer>[1] = (
    req,
    res
  ) => {
    if (!thirdPartyServerHandler) {
      res.statusCode = 500;
      res.end('no thirdPartyServerHandler is defined');
      return;
    }
    thirdPartyServerHandler(req, res);
  };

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
              dataUrl
              authUrl
              keys { id }
            }
          }
        `,
      })
    ).data.createExternalDataSource;

    expect(newDataSource).toMatchObject({
      id: expect.stringMatching(/.+/),
      dataUrl: expect.stringMatching(/http:\/\/.+/),
      authUrl: expect.stringMatching(/http:\/\/.+/),
      keys: [],
    });

    externalDataSource = newDataSource;
  });

  it('trying to fetch data from one with no keys results in authentication error', async () => {
    const fetchOptions = ctx.http.withAuthOptions((await ctx.auth()).token);
    const { dataUrl } = getDefined(externalDataSource);
    const response = await fetch(dataUrl, fetchOptions);
    expect(response.ok).toBe(false);
    expect(response.status).toBe(401);
    expect(await response.text()).toMatch(/needs authentication/i);
  });

  beforeAll((done) => {
    // Create third-party server
    thirdPartyServer = createServer(thirdPartyServerProxy);

    getPort()
      .then((port) => {
        thirdPartyServerPort = port;
        getDefined(thirdPartyServer).listen(port, () => done());
      })
      .catch(done);
  });

  afterAll((done) => {
    // close third-party server
    if (thirdPartyServer) {
      thirdPartyServer.close(done);
    } else {
      done();
    }
  });

  it('client is able to do the oauth dance', async () => {
    let saveTokenUrl: string | null = null;
    const fetchWithAuthOptions = ctx.http.withAuthOptions(
      (await ctx.auth()).token
    );
    const { authUrl } = getDefined(externalDataSource);
    const response = await fetch(authUrl, {
      ...fetchWithAuthOptions,
      headers: {
        ...fetchWithAuthOptions.headers,
        'x-use-third-party-test-server': `http://localhost:${getDefined(
          thirdPartyServerPort
        )}`,
      },
      redirect: 'manual', // manual redirect because we're mocking auth provider
    });

    // expect a redirect
    expect(response.status).toBe(302);
    const redirectTo = response.headers.get('Location');
    expect(redirectTo).toMatch(
      /^http:\/\/localhost:[0-9]+\/testdatasource\/authorization\?.*$/
    );

    // handle third-party auth request
    thirdPartyServerHandler = (req, res) => {
      expect(req.method).toBe('GET');
      const url = new URL(
        getDefined(req.url),
        `http://localhost:${getDefined(thirdPartyServerPort)}`
      );
      const params = url.searchParams;
      expect(params.get('scope')).toMatch(/^.+$/);
      expect(params.get('redirect_uri')).toMatch(
        /^http:\/\/localhost:[0-9]+\/api\/externaldatasources\/.+\/callback/
      );
      saveTokenUrl = params.get('redirect_uri');
      expect(params.get('client_id')).toMatch(/^.+$/);

      res.statusCode = 201;
      res.end('ok');
    };

    // simulate client-side redirect
    const authResponse = await fetch(getDefined(redirectTo));
    expect(authResponse.ok).toBe(true);

    const url = getDefined(saveTokenUrl, 'no save token url');
    const code = nanoid();
    const saveToken = new URL(`${url}?code=${code}`);

    // handle third-party token fetch request
    thirdPartyServerHandler = (req, res) => {
      // console.log(req);
      expect(req.method).toBe('POST');
      const reqUrl = new URL(
        getDefined(req.url),
        `http://localhost:${getDefined(thirdPartyServerPort)}`
      );
      expect(reqUrl.pathname).toBe('/testdatasource/token');
      res.end('hey hey');
    };

    // continue simulating client-side redirect
    const saveTokenResponse = await fetch(saveToken.toString(), {
      ...fetchWithAuthOptions,
      headers: {
        ...fetchWithAuthOptions.headers,
        'x-use-third-party-test-server': `http://localhost:${getDefined(
          thirdPartyServerPort
        )}`,
      },
    });
    expect(saveTokenResponse.ok).toBe(true);
  });

  it.todo('fetching data works after having access token');
});
