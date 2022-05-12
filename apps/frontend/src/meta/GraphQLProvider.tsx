import { FC, ReactNode } from 'react';
import { createClient, Provider } from 'urql';

const ORIGIN =
  typeof window !== 'undefined'
    ? window.location.origin
    : 'http://localhost:4200';

const client = createClient({
  url: `${ORIGIN}/graphql`,
  fetchOptions: () => ({
    credentials: 'same-origin',
  }),
  suspense: true, // React Suspense
});

interface GraphQLProviderProps {
  readonly children: ReactNode;
}

export const GraphQLProvider: FC<GraphQLProviderProps> = ({ children }) => {
  return <Provider value={client}>{children}</Provider>;
};
