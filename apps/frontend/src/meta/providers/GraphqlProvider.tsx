import { FC, ReactNode } from 'react';
import {
  createClient,
  dedupExchange,
  fetchExchange,
  Provider as UrqlProvider,
} from 'urql';
import { cacheExchange } from '@urql/exchange-graphcache';
import {
  CREATE_WORKSPACE,
  GetWorkspacesWithPadsQuery,
  REMOVE_WORKSPACE,
} from '../../workspaces/workspace/queries';

const client = createClient({
  url: new URL(`/graphql`, window.location.origin).toString(),
  fetchOptions: () => ({
    credentials: 'same-origin',
  }),
  suspense: true, // React Suspense
  exchanges: [
    dedupExchange,
    cacheExchange({
      updates: {
        Mutation: {
          [CREATE_WORKSPACE](result, _args, cache) {
            cache.updateQuery({ query: GetWorkspacesWithPadsQuery }, (data) => {
              data.workspaces.push(result.createWorkspace);
              return data;
            });
          },
          [REMOVE_WORKSPACE](_result, args, cache) {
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
