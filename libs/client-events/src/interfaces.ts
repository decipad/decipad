export interface PageEvent {
  type: 'page';
  url: string;
}

export interface ActionEvent {
  type: 'action';
  subject: string;
  action: string;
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
