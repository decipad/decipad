import { DocSyncEditor } from '@decipad/docsync';
import { MyEditor } from '@decipad/editor-types';
import {
  EditorStylesContext,
  EditorStylesContextValue,
} from '@decipad/react-contexts';
import { notebooks, useRouteParams } from '@decipad/routing';
import { NotebookPage } from '@decipad/ui';
import { Notebook as Editor } from '@decipad/notebook';
import { FC, useCallback, useMemo, useState } from 'react';
import { useRenameNotebookMutation } from '../../graphql';
import { ErrorPage } from '../../meta';
import { useAnimateMutations } from './hooks/useAnimateMutations';
import { useChecklist } from './hooks/useChecklist';
import { useNotebookStateAndActions } from './hooks/useNotebookStateAndActions';
import Topbar from './Topbar';
import EditorIcon from './EditorIcon';

// const loadTopbar = () =>
//   import(/* webpackChunkName: "notebook-topbar" */ './Topbar');
// const Topbar = lazy(loadTopbar);
// const loadEditorIcon = () =>
//   import(/* webpackChunkName: "notebook-editor-icon" */ './EditorIcon');
// const EditorIcon = lazy(loadEditorIcon);
// const loadEditor = () =>
//   import(/* webpackChunkName: "notebook-editor" */ './Editor');
// const Editor = lazy(loadEditor);

// prefetch
// loadTopbar().then(loadEditorIcon);

const Notebook: FC = () => {
  const [editor, setEditor] = useState<MyEditor | undefined>();
  const [docsync, setDocsync] = useState<DocSyncEditor | undefined>();

  const {
    notebook: { id: notebookId },
    secret,
  } = useRouteParams(notebooks({}).notebook);

  const {
    error,
    notebook,
    initialState,
    connectionParams,
    hasLocalChanges,
    hasUnpublishedChanges,
    isReadOnly,
    isPublic,
    isPublishing,
    icon,
    iconColor,
    updateIcon,
    updateIconColor,
    duplicate,
    removeLocalChanges,
    publishNotebook,
    unpublishNotebook,
    inviteEditorByEmail,
    removeEditorById,
    getAttachmentForm,
    onAttached,
  } = useNotebookStateAndActions({
    notebookId,
    editor,
    docsync,
  });

  const [, renameNotebook] = useRenameNotebookMutation();

  const { checklistState, handleChecklistStateChange } = useChecklist({
    isPublic,
  });

  const duplicateNotebook = useCallback(() => {
    handleChecklistStateChange({
      type: 'newGoal',
      goalName: 'Duplicate this notebook',
    });
    duplicate();
  }, [handleChecklistStateChange, duplicate]);

  const publishNotebookWithMetrics = useCallback(() => {
    handleChecklistStateChange({
      type: 'newGoal',
      goalName: 'Share this notebook',
    });
    publishNotebook();
  }, [handleChecklistStateChange, publishNotebook]);

  useAnimateMutations();

  const onNotebookTitleChange = useCallback(
    (newName: string) => {
      const nameTrimmed = newName.trim();
      renameNotebook({
        id: notebookId,
        name: nameTrimmed,
      });
      window.history.replaceState(
        {},
        nameTrimmed,
        notebooks({}).notebook({
          notebook: { id: notebookId, name: nameTrimmed },
        }).$
      );
    },
    [notebookId, renameNotebook]
  );

  const styles = useMemo(
    () => ({ color: iconColor }),
    [iconColor]
  ) as EditorStylesContextValue;

  if (error) {
    if (/no such/i.test(error?.message))
      return <ErrorPage Heading="h1" wellKnown="404" />;
    if (/forbidden/i.test(error?.message)) {
      return <ErrorPage Heading="h1" wellKnown="403" />;
    }
    throw error;
  }

  return (
    <EditorStylesContext.Provider value={styles}>
      <NotebookPage
        notebook={
          <Editor
            notebookMetaLoaded={notebook != null}
            notebookTitle={notebook?.name ?? ''}
            onNotebookTitleChange={onNotebookTitleChange}
            notebookId={notebookId}
            readOnly={isReadOnly}
            secret={secret}
            connectionParams={connectionParams}
            initialState={initialState}
            onEditor={setEditor}
            onDocsync={setDocsync}
            checklistState={checklistState}
            onChecklistStateChange={handleChecklistStateChange}
            getAttachmentForm={getAttachmentForm}
            onAttached={onAttached}
          />
        }
        notebookIcon={
          <EditorIcon
            color={iconColor}
            icon={icon ?? 'Rocket'}
            onChangeIcon={updateIcon}
            onChangeColor={updateIconColor}
            readOnly={isReadOnly}
          />
        }
        topbar={
          <Topbar
            notebook={notebook}
            hasLocalChanges={hasLocalChanges}
            hasUnpublishedChanges={hasUnpublishedChanges}
            isPublishing={isPublishing}
            duplicateNotebook={duplicateNotebook}
            removeLocalChanges={removeLocalChanges}
            publishNotebook={publishNotebookWithMetrics}
            unpublishNotebook={unpublishNotebook}
            inviteEditorByEmail={inviteEditorByEmail}
            removeEditorById={removeEditorById}
          />
        }
      />
    </EditorStylesContext.Provider>
  );
};

export default Notebook;
