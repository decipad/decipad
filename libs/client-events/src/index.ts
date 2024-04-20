import { createContext, useContext } from 'react';
import type { ActionEvent } from './action';
import type { PageEvent } from './page';
import type { ChecklistEvent } from './checklist';
import type { EventArgs } from 'react-ga';
import type { GroupEvent } from './group';

export type ClientEvent = PageEvent | ActionEvent | ChecklistEvent | GroupEvent;

export type SegmentEventArgs = {
  segmentEvent: ClientEvent;
};

export type GaEventArgs = {
  gaEvent: EventArgs;
};

export type HandleClientEventArgs =
  | SegmentEventArgs
  | GaEventArgs
  | (SegmentEventArgs & GaEventArgs);

export type ClientEventContextType = (
  arg0: HandleClientEventArgs
) => Promise<unknown>;

const noop = () => Promise.resolve();

export const ClientEventsContext = createContext<ClientEventContextType>(noop);

export const useClientEvents = () => useContext(ClientEventsContext);

export * from './group';
export * from './getAnalytics';
export * from './action';
