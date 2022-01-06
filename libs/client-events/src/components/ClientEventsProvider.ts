import { createContext, useContext } from 'react';
import {
  ClientEvent,
  ClientEventsContextValue,
  ClientEventsListener,
  UnsubscribeClientEventsListener,
} from '../interfaces';

export const makeClientEventsContextValue = (): ClientEventsContextValue => {
  const listeners = new Set<ClientEventsListener>();

  const subscribe = (
    listener: ClientEventsListener
  ): UnsubscribeClientEventsListener => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const emit = (event: ClientEvent): void => {
    for (const listener of listeners) {
      try {
        listener.call(null, event);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err);
      }
    }
  };

  return {
    emit,
    subscribe,
  };
};

const ClientEventsContext = createContext<ClientEventsContextValue>(
  makeClientEventsContextValue()
);

export const ClientEventsProvider = ClientEventsContext.Provider;

export const useClientEvents: () => ClientEventsContextValue = () =>
  useContext(ClientEventsContext);
