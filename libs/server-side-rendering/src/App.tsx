/* eslint-disable import/no-extraneous-dependencies */
import { FC } from 'react';
import { StaticRouter } from 'react-router-dom/server';
import { Provider as GraphqlProvider, Client } from 'urql';
// eslint-disable-next-line import/no-relative-packages
import AppLoader from '../../../apps/frontend/src/AppLoader';

interface AppProps {
  location: string;
  client: Client;
}

export const App: FC<AppProps> = ({ location, client }) => {
  return (
    <StaticRouter location={location}>
      <GraphqlProvider value={client}>
        <AppLoader />
      </GraphqlProvider>
    </StaticRouter>
  );
};
