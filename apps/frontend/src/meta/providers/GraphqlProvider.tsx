import { cacheExchange } from '@urql/exchange-graphcache';
import { FC, ReactNode } from 'react';
import {
  createClient,
  dedupExchange,
  fetchExchange,
  Provider as UrqlProvider,
} from 'urql';
import {
  GetWorkspacesDocument,
  GetWorkspacesQuery,
  GraphCacheConfig,
} from '../../graphql/generated';

const client = createClient({
  url: new URL(`/graphql`, window.location.origin).toString(),
  fetchOptions: () => ({
    credentials: 'same-origin',
  }),
  suspense: true, // React Suspense
  exchanges: [
    dedupExchange,
    cacheExchange<GraphCacheConfig>({
      updates: {
        Mutation: {
          createWorkspace(result, _args, cache) {
            cache.updateQuery<GetWorkspacesQuery>(
              { query: GetWorkspacesDocument },
              (data) => {
                data?.workspaces.push(result.createWorkspace);
                return data;
              }
            );
          },
          removeWorkspace(_result, args, cache: any) {
            cache.invalidate({
              __typename: 'Workspace',
              id: args.id,
            });
          },
        },
      },
    }),
    fetchExchange,
  ],
});

interface GraphqlProviderProps {
  readonly children: ReactNode;
}

export const GraphqlProvider: FC<GraphqlProviderProps> = ({ children }) => {
  return <UrqlProvider value={client}>{children}</UrqlProvider>;
};
