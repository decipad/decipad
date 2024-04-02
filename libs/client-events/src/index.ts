import { createContext } from 'react';
import { ActionEvent } from './action';
import { PageEvent } from './page';
import { ChecklistEvent } from './checklist';
import { EventArgs } from 'react-ga';

export type HandleClientEventArgs =
  | {
      segmentEvent: ClientEvent;
    }
  | {
      gaEvent: EventArgs;
    }
  | {
      segmentEvent: ClientEvent;
      gaEvent: EventArgs;
    };

export type ClientEvent = PageEvent | ActionEvent | ChecklistEvent;
export type ClientEventContextType = (
  arg0: HandleClientEventArgs
) => Promise<void>;

const noop = () => Promise.resolve();

export const ClientEventsContext = createContext<ClientEventContextType>(noop);

export * from './getAnalytics';
export * from './action';
