/* eslint-disable import/no-extraneous-dependencies */
import { FC, StrictMode } from 'react';
import { StaticRouter } from 'react-router-dom/server';
import { Provider as GraphqlProvider, Client } from 'urql';
// eslint-disable-next-line import/no-relative-packages
import AppLoader from '../../../apps/frontend/src/AppLoader';

interface AppProps {
  location: string;
  urlBase: string;
  client: Client;
}

export const App: FC<AppProps> = ({ location, urlBase, client }) => {
  return (
    <StrictMode>
      <StaticRouter location={location}>
        <GraphqlProvider value={client}>
          <AppLoader />
        </GraphqlProvider>
      </StaticRouter>
    </StrictMode>
  );
};
