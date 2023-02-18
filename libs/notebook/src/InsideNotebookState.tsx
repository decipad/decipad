import { useNotebookState } from '@decipad/notebook-state';
import { useEditorUserInteractionsContext } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { useSession } from 'next-auth/react';
import { useEditorPlugins } from '../../editor-config/src/useEditorPlugins';
import type { NotebookProps } from './NotebokProps';

type InsideNodebookStateProps = Omit<
  NotebookProps,
  'getAttachmentForm' | 'onAttached'
>;
console.log(!!useEditorPlugins);

export const InsideNotebookState = ({
  notebookId,
  notebookMetaLoaded,
  notebookTitle,
  onNotebookTitleChange,
  readOnly,
  secret,
  connectionParams,
  initialState,
  onEditor,
  onDocsync,
}: InsideNodebookStateProps) => {
  // User warning
  const toast = useToast();
  const { data: session } = useSession();

  const {
    initComputer,
    initEditor,
    editor,
    computer,
    loadedFromRemote,
    timedOutLoadingFromRemote,
    hasLocalChanges,
    destroy,
  } = useNotebookState();

  const interactions = useEditorUserInteractionsContext();

  const loaded = loadedFromRemote || timedOutLoadingFromRemote;

  return <>Heydude notebook editor!</>;
};
