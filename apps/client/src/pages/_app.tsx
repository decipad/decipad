import { AppProps } from 'next/app';
import { NextSeo } from 'next-seo';
import { FC } from 'react';

function App({ Component, pageProps }: AppProps): ReturnType<FC> {
  return (
    <>
      <NextSeo
        title="Decipad - Make sense of numbers"
        description="Decipad is a new way to create, collaborate and build anything you want using numbers. No code. No spreadsheets. No fuss."
        openGraph={{
          url: 'https://decipad.com',
          title: 'Decipad - Make sense of numbers',
          description:
            'Decipad is a new way to create, collaborate and build anything you want using numbers. No code. No spreadsheets. No fuss.',
          images: [
            {
              url: 'https://uploads-ssl.webflow.com/61dda5267f2552f1a1c52b1f/61deeb588a487ba23a83cefd_Social%20—%20OG%20Image.png',
              width: 1200,
              height: 630,
              alt: 'Decipad cover image',
            },
          ],
          site_name: 'Decipad',
        }}
        twitter={{
          handle: '@decipad',
          site: '@decipad',
          cardType: 'summary_large_image',
        }}
      />
      <div suppressHydrationWarning style={{ height: '100%' }}>
        {typeof window === 'undefined' ? null : <Component {...pageProps} />}
      </div>
    </>
  );
}

export default App;
