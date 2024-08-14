import type { ExternalDataSourceProvider } from '@decipad/backendtypes';
import { gsheets } from './gsheets';
import { notion } from './notion';
import { hubspot } from './hubspot';
import type {
  GoogleSheetProvider,
  HubspotProvider,
  NotionProvider,
} from './types';

export type Provider = NotionProvider | GoogleSheetProvider | HubspotProvider;

export const providers: Partial<
  Record<ExternalDataSourceProvider, () => Provider>
> = {
  gsheets,
  notion,
  hubspot,
};
