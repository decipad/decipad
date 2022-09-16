import { DocSyncEditor } from '@decipad/docsync';
import { MyEditor } from '@decipad/editor-types';
import { StarterChecklistStateChange } from '@decipad/react-contexts';
import { notebooks, useRouteParams } from '@decipad/routing';
import {
  EditorPlaceholder,
  LoadingLogo,
  NotebookIconPlaceholder,
  NotebookPage,
  TopbarPlaceholder,
} from '@decipad/ui';
import { FC, lazy, useState } from 'react';
import { useRenameNotebookMutation, useFulfilGoalMutation, useUpdateUserMutation, useUserQuery } from '../../graphql';
import { ErrorPage, Frame } from '../../meta';
import { useNotebookStateAndActions } from './hooks/useNotebookStateAndActions';

const loadTopbar = () =>
  import(/* webpackChunkName: "notebook-topbar" */ './Topbar');
const Topbar = lazy(loadTopbar);
const loadEditorIcon = () =>
  import(/* webpackChunkName: "notebook-editor-icon" */ './EditorIcon');
const EditorIcon = lazy(loadEditorIcon);
const loadEditor = () =>
  import(/* webpackChunkName: "notebook-editor" */ './Editor');
const Editor = lazy(loadEditor);

// prefetch
loadTopbar().then(loadEditorIcon).then(loadEditor);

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
    hasLocalChanges,
    isReadOnly,
    isPublic,
    icon,
    iconColor,
    updateIcon,
    updateIconColor,
    duplicate,
    removeLocalChanges,
    setNotebookPublic,
  } = useNotebookStateAndActions({
    notebookId,
    editor,
    docsync,
  });

  const { data: notebookData, error: notebookError } = result;
  const notebook = notebookData?.getPadById;

  const isReadOnly = notebook?.myPermissionType === 'READ';

  const [icon, setIcon] = useState<Icon>('Rocket');
  const [iconColor, setIconColor] = useState<IconColor>('Catskill');

  const [, renameNotebook] = useRenameNotebookMutation();
  const [, updateNotebookIcon] = useUpdateNotebookIconMutation();

  if (error) {
    if (/no such/i.test(error?.message))
  const handleChecklistStateChange = useCallback(
    (props: StarterChecklistStateChange) => {
      if (props.type === 'newGoal') {
        createGoal({
          props,
        }).catch((err) => console.warn(err));
        updateUser({
      } else {
          props: {
            hideChecklist: true,
          },
        }).catch((err) => console.warn(err));
      }
    [createGoal, updateUser]
    },
  );
      return <ErrorPage Heading="h1" wellKnown="404" />;
    throw error;
  }

  return (
    <Frame
      Heading="h1"
      title={notebook?.name ?? ''}
      suspenseFallback={<LoadingLogo />}
    >
      <NotebookPage
        notebook={
          <Frame
            Heading="h1"
            title={null}
            suspenseFallback={<EditorPlaceholder />}
          >
            <Editor
              notebookTitle={notebook?.name ?? ''}
              onNotebookTitleChange={(newName) => {
                renameNotebook({
                  id: notebookId,
                  name: newName,
                });
              }}
              notebookId={notebookId}
              readOnly={isReadOnly}
              secret={secret}
              onEditor={setEditor}
              onDocsync={setDocsync}
              checklistState={{
                goals: !checklistState ? [] : checklistState,
                hide: !!checklistShow,
              }}
              onChecklistStateChange={handleChecklistStateChange}
            />
          </Frame>
        }
        notebookIcon={
          <Frame
            Heading="h1"
            title={null}
            suspenseFallback={<NotebookIconPlaceholder />}
          >
            <EditorIcon
              color={iconColor ?? 'Catskill'}
              icon={icon ?? 'Rocket'}
              onChangeIcon={updateIcon}
              onChangeColor={updateIconColor}
              readOnly={isReadOnly}
            />
          </Frame>
        }
        topbar={
          <Frame
            Heading="h1"
            title={null}
            suspenseFallback={<TopbarPlaceholder />}
          >
            <Topbar
              notebookId={notebookId}
              notebook={notebook}
              isNotebookPublic={isPublic}
              hasLocalChanges={hasLocalChanges}
              duplicateNotebook={duplicate}
              removeLocalChanges={removeLocalChanges}
              setNotebookPublic={setNotebookPublic}
            />
          </Frame>
        }
      />
    </Frame>
  );
};

export default Notebook;
