import { ExternalDataSource } from '@decipad/backendtypes';
import test from './sandbox';
import getDefined from './utils/get-defined';

test('external data source', (ctx) => {
  const { test: it } = ctx;
  let externalDataSource: ExternalDataSource | undefined;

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
              keys { id }
            }
          }
        `,
      })
    ).data.createExternalDataSource;

    expect(newDataSource).toMatchObject({
      id: expect.stringMatching(/.+/),
      dataPath: expect.stringMatching(/http:\/\/.+/),
      keys: [],
    });

    externalDataSource = newDataSource;
  });

  it('fetching one with no keys results in auth error', async () => {
    const fetchOptions = ctx.http.withAuthOptions((await ctx.auth()).token);
    const dataUrl = getDefined(externalDataSource).dataPath;
    console.log('fetching', dataUrl);
    const response = await global.fetch(dataUrl, fetchOptions);
    expect(response.ok).toBe(false);
    expect(response.status).toBe(401);
  });

  it.todo('client is able to do the oauth dance');
  it.todo('fetching data works after having access token');
});
