import { GetNotebookMetaQuery } from '@decipad/graphql-client';
import {
  NotebookEventName,
  NotebookMetaActionsReturn,
} from '@decipad/interfaces';
import { Dispatch, SetStateAction } from 'react';

export type NotebookAliasesProps = {
  notebookId: string;
  notebookName: string;
  aliases: NonNullable<GetNotebookMetaQuery['getPadById']>['aliases'];
  onRemoveAlias: NotebookMetaActionsReturn['onRemoveAlias'];
};

export type Event = {
  name: string;
  created_at: number;
  meta?: string | null;
  id: string;
};

export type NotebookAliasesDetailProps = {
  aliasMeta: AliasInfo;
  setOpenLinkAlias: Dispatch<SetStateAction<AliasInfo | null>>;
};

export type AliasInfo = NonNullable<
  GetNotebookMetaQuery['getPadById']
>['aliases'][number] & {
  tab?: 'analytics';
  events?: Array<
    | ({ name: NotebookEventName } & Omit<Event, 'name'>)
    | ({ name: string } & Omit<Event, 'name'> & { unsupportedEvent?: true })
  >;
};

export type NotebookAliasesListProps = {
  notebookId: string;
  notebookName: string;
  aliases: NonNullable<GetNotebookMetaQuery['getPadById']>['aliases'];
  setOpenLinkAlias: Dispatch<SetStateAction<AliasInfo | null>>;
  onRemoveAlias: NotebookMetaActionsReturn['onRemoveAlias'];
};

export type DeviceCount = {
  Desktop?: number;
  Mobile?: number;
  Tablet?: number;
};

export type ParsedEventMeta = {
  device?: string;
  browser?: string;
  language?: string;
  country?: string;
  stableIdentifier?: string;
  name?: string;
  value?: string;
};

export type EventWithParsedMeta = Event & {
  parsedMeta: ParsedEventMeta;
};

export type EventType = NonNullable<AliasInfo['events']>[number] & {
  parsedMeta: ParsedEventMeta;
};
