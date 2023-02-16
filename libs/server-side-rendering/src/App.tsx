/* eslint-disable import/no-extraneous-dependencies */
import { CacheProvider, EmotionCache } from '@emotion/react';
import { FC, StrictMode } from 'react';
import { StaticRouter } from 'react-router-dom/server';
import { Provider as GraphqlProvider, Client } from 'urql';
// eslint-disable-next-line import/no-relative-packages
import AppLoader from '../../../apps/frontend/src/AppLoader';

interface AppProps {
  location: string;
  urlBase: string;
  client: Client;
  emotionCache: EmotionCache;
}

export const App: FC<AppProps> = ({ location, client, emotionCache }) => {
  return (
    <StrictMode>
      <StaticRouter location={location}>
        <GraphqlProvider value={client}>
          <CacheProvider value={emotionCache}>
            <AppLoader />
          </CacheProvider>
        </GraphqlProvider>
      </StaticRouter>
    </StrictMode>
  );
};
