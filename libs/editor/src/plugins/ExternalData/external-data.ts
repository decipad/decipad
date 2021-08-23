import { ApolloClient, InMemoryCache } from '@apollo/client';
import { CREATE_EXTERNAL_DATA_SOURCE } from '@decipad/queries';

interface CreateExternalDataSourceResult {
  externalDataSourceId: string;
  dataUrl: string;
  authUrl: string;
}

export async function createExternalDataSource(
  name: string,
  provider: string,
  externalId: string
): Promise<CreateExternalDataSourceResult> {
  const client = getClient();
  const { data } = await client.mutate({
    mutation: CREATE_EXTERNAL_DATA_SOURCE,
    variables: {
      name,
      provider,
      externalId,
    },
  });

  const { dataUrl, authUrl, id } = data.createExternalDataSource;
  return { dataUrl, authUrl, externalDataSourceId: id };
}

function getClient() {
  return new ApolloClient({
    uri: '/graphql',
    cache: new InMemoryCache(),
  });
}
