export interface PageEvent {
  type: 'page';
  category: string;
  url: string;
  props?: Record<string, string | boolean | number>;
}

export interface ActionEvent {
  type: 'action';
  action: string;
  props?: Record<string, string | boolean | number>;
}

export type ClientEvent = PageEvent | ActionEvent;

export type UnsubscribeClientEventsListener = () => void;
export type ClientEventsListener = (event: ClientEvent) => void;

export interface ClientEventsContextValue {
  emit: (event: ClientEvent) => void;
  subscribe: (
    listener: ClientEventsListener
  ) => UnsubscribeClientEventsListener;
}
