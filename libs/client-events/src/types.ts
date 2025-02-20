import type { ActionEvent } from './action';
import type { PageEvent } from './page';

export type ClientEvent = PageEvent | ActionEvent;

export type AnalyticsProviderApi = {
  identify: (userId: string, traits: Record<string, unknown>) => void;
  track: (event: ClientEvent) => void;
  page: (page: string) => void;
};
