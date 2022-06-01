import { FC, ReactNode } from 'react';
import { createClient, Provider as UrqlProvider } from 'urql';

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

interface GraphqlProviderProps {
  readonly children: ReactNode;
}

export const GraphqlProvider: FC<GraphqlProviderProps> = ({ children }) => {
  return <UrqlProvider value={client}>{children}</UrqlProvider>;
};
