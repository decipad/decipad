import { ExternalDataSource } from '@decipad/backendtypes';
import test from './sandbox';

test('external data sources', ({
  test: it,
  graphql: { withAuth },
  gql,
  auth,
}) => {
  let externalDataSource: ExternalDataSource | undefined;
  it('can be created', async () => {
    const client = withAuth(await auth());

    const newDataSource = (
      await client.mutate({
        mutation: gql`
          mutation {
            createExternalDataSource(
              dataSource: {
                name: "test data source 1"
                provider: other
                externalId: "external id"
              }
            ) {
              id
              name
              provider
              externalId
              dataPath
            }
          }
        `,
      })
    ).data.createExternalDataSource;

    expect(newDataSource).toMatchObject({
      id: expect.stringMatching(/.+/),
      name: 'test data source 1',
      provider: 'other',
      externalId: 'external id',
    });

    externalDataSource = newDataSource;
  });

  it('can be fetched', async () => {
    const client = withAuth(await auth());

    const dataSource = (
      await client.query({
        query: gql`
          query {
            getExternalDataSource(id: "${externalDataSource!.id}") {
              id
              name
              provider
              externalId
              dataPath
            }
          }
        `,
      })
    ).data.getExternalDataSource;

    expect(dataSource).toMatchObject(externalDataSource!);
  });
  it.todo('cannot be fetched by other user');
  it.todo('can be updated');
  it.todo('cannot be modified by other user');
  it.todo('can be removed');
  it.todo('can be created');
  it.todo('can be shared with another user');
  it.todo('can be fetched by participating user');
  it.todo('cannot be modified by user that has read-only access');
  it.todo('data can be fetched');
});
