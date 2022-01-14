/* eslint-disable no-underscore-dangle */
import { ApolloProvider } from '@apollo/client';
import { ChakraProvider } from '@chakra-ui/react';
import { GlobalStyles, theme } from '@decipad/ui';
import { Provider as AuthProvider, useSession } from 'next-auth/client';
import { AppProps } from 'next/app';
import Head from 'next/head';
import { FC } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from 'react-toast-notifications';
import { useApollo } from '../lib/apolloClient';
import { Router } from '../routes';
import { IdentifyUserAnalytics } from '../components/IdentifyUserAnalytics';
import { ClientEventsAnalytics } from '../components/ClientEventsAnalytics';

const inBrowser = typeof window !== 'undefined';

if (inBrowser && process.env.NEXT_PUBLIC_HOTJAR_SITE_ID) {
  // HOTJAR POLLUTION
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any)._hjSettings = {
    hjid: process.env.NEXT_PUBLIC_HOTJAR_SITE_ID,
    hjsv: 6,
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).hj = (...args: unknown[]) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ((window as any).hj.q = (window as any).hj.q || []).push(args);
  };
}

const Index = ({ pageProps = {} }: AppProps): ReturnType<FC> => {
  const apolloClient = useApollo(pageProps);
  const [session] = useSession();

  return (
    <>
      <Head>
        <title>Decipad</title>
        <link
          href="/assets/decipad-logo-mark-one-color-rgb-864px@72ppi.png"
          rel="shortcut icon"
          type="image/x-icon"
        />
        <link
          href="/assets/decipad-logo-mark-one-color-rgb-864px@72ppi.png"
          rel="apple-touch-icon"
        />
        {process.env.NEXT_PUBLIC_HOTJAR_SITE_ID && (
          <script
            async
            src={`https://static.hotjar.com/c/hotjar-${process.env.NEXT_PUBLIC_HOTJAR_SITE_ID}.js?sv=6`}
          />
        )}
      </Head>
      <ClientEventsAnalytics>
        <ToastProvider autoDismiss placement="bottom-right">
          <AuthProvider session={session ?? undefined}>
            <IdentifyUserAnalytics>
              <ApolloProvider client={apolloClient}>
                <GlobalStyles>
                  <ChakraProvider theme={theme}>
                    <BrowserRouter>
                      <Router />
                    </BrowserRouter>
                  </ChakraProvider>
                </GlobalStyles>
              </ApolloProvider>
            </IdentifyUserAnalytics>
          </AuthProvider>
        </ToastProvider>
      </ClientEventsAnalytics>
    </>
  );
};

export default Index;
