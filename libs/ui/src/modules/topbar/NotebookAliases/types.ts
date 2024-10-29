import { GetNotebookMetaQuery } from '@decipad/graphql-client';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';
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
  meta: string;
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
};

export type NotebookAliasesListProps = {
  notebookId: string;
  notebookName: string;
  aliases: NonNullable<GetNotebookMetaQuery['getPadById']>['aliases'];
  setOpenLinkAlias: Dispatch<SetStateAction<AliasInfo | null>>;
  onRemoveAlias: NotebookMetaActionsReturn['onRemoveAlias'];
};
