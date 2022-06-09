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
import * as schema from '../../graphql/schema.generated.json';

const client = createClient({
  url: new URL(`/graphql`, window.location.origin).toString(),
  fetchOptions: () => ({
    credentials: 'same-origin',
  }),
  suspense: true, // React Suspense
  exchanges: [
    dedupExchange,
    cacheExchange<GraphCacheConfig>({
      schema: schema as any,
      keys: {
        PagedPadResult() {
          return null;
        },
        PadAccess() {
          return null;
        },
        UserAccess() {
          return null;
        },
      },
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
          createPad(result, _args, cache) {
            cache.updateQuery<GetWorkspacesQuery>(
              { query: GetWorkspacesDocument },
              (data) => {
                data?.workspaces
                  .find(({ id }) => result.createPad.workspace?.id === id)
                  ?.pads.items.push(result.createPad);
                return data;
              }
            );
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
