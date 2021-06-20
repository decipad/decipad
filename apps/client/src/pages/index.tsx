import React from 'react';
import { ApolloProvider } from '@apollo/client';
import { ChakraProvider } from '@chakra-ui/react';
import { RuntimeProvider } from '@decipad/editor';
import { theme } from '@decipad/ui';
import { useSession, Provider as AuthProvider } from 'next-auth/client';
import Head from 'next/head';
import { BrowserRouter, Switch, Route } from 'react-router-dom';
import { LoadingSpinnerPage, Landing } from '@decipad/ui';
import { useApollo } from '../lib/apolloClient';
import Playground from '../routes/Playground';
import Home from '../routes/Home';
import Workspace from '../routes/Workspace';

const App = ({ pageProps = {} }) => {
  const apolloClient = useApollo(pageProps);
  const [session, loading] = useSession();

  if (loading) {
    return <LoadingSpinnerPage />;
  }
  return (
    <div>
      <Head>
        <title>Decipad</title>
      </Head>
      <AuthProvider session={session!}>
        <BrowserRouter>
          <ApolloProvider client={apolloClient}>
            <ChakraProvider resetCSS theme={theme}>
              <RuntimeProvider>
                {!session ? (
                  <Landing />
                ) : (
                  <Switch>
                    <Route path="/">
                      <Home session={session} />
                    </Route>
                    <Route
                      path="/workspaces:workspaceid"
                      render={({ match }) =>
                        Workspace({ workspaceId: match.params.workspaceid })
                      }
                    />
                    <Route path="/playground">
                      <Playground />
                    </Route>
                  </Switch>
                )}
              </RuntimeProvider>
            </ChakraProvider>
          </ApolloProvider>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
};

export default App;
