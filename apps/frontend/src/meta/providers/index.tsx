import { ToastDisplay } from '@decipad/ui';
import { FC, ReactNode } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';
import { AnalyticsProvider } from './AnalyticsProvider';
import { IntercomProvider } from './IntercomProvider';
import { UpdatesHandler } from './UpdatesHandler';

const backendForDND = () =>
  'window' in globalThis && 'ontouchstart' in window
    ? TouchBackend
    : HTML5Backend;

export const Providers: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ToastDisplay>
      <UpdatesHandler>
        <AnalyticsProvider>
          <IntercomProvider>
            <DndProvider backend={backendForDND()}>{children}</DndProvider>
          </IntercomProvider>
        </AnalyticsProvider>
      </UpdatesHandler>
    </ToastDisplay>
  );
};
