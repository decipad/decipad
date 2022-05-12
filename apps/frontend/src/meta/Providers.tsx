import { FC, ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider as NextAuthProvider } from 'next-auth/client';
import { GlobalStyles } from '@decipad/ui';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { GraphQLProvider } from './GraphQLProvider';

export const Providers: FC<{ children: ReactNode }> = ({ children }) => {
  // TODO do we still need hotjar?
  // TODO more meta aspects
  return (
    <NextAuthProvider>
      <BrowserRouter>
        <GraphQLProvider>
          <DndProvider backend={HTML5Backend}>
            <GlobalStyles>{children}</GlobalStyles>
          </DndProvider>
        </GraphQLProvider>
      </BrowserRouter>
    </NextAuthProvider>
  );
};
