import { FC, ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider as NextAuthProvider } from 'next-auth/client';
import { GlobalStyles } from '@decipad/ui';

export const Providers: FC<{ children: ReactNode }> = ({ children }) => {
  // TODO do we still need hotjar?
  // TODO more meta aspects
  return (
    <NextAuthProvider>
      <BrowserRouter>
        <GlobalStyles>{children}</GlobalStyles>
      </BrowserRouter>
    </NextAuthProvider>
  );
};
