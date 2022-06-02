import { FC, ReactNode } from 'react';
import { createClient, Provider as UrqlProvider } from 'urql';

const client = createClient({
  url: new URL(`/graphql`, window.location.origin).toString(),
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
