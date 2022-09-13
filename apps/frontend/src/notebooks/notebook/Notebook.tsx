import { DocSyncEditor } from '@decipad/docsync';
import { MyEditor } from '@decipad/editor-types';
import { notebooks, useRouteParams } from '@decipad/routing';
import { EditorIcon, LoadingLogo, NotebookPage, atoms } from '@decipad/ui';
import { FC, useState } from 'react';
import { Notebook as NotebookEditor } from '@decipad/notebook';
import { useRenameNotebookMutation } from '../../graphql';
import { ErrorPage, Frame } from '../../meta';
import { useNotebookStateAndActions } from './hooks/useNotebookStateAndActions';
import { Topbar } from './Topbar';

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

  const [, renameNotebook] = useRenameNotebookMutation();

  if (error) {
    if (/no such/i.test(error?.message))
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
            suspenseFallback={<atoms.EditorPlaceholder />}
          >
            <NotebookEditor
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
            />
          </Frame>
        }
        notebookIcon={
          <Frame
            Heading="h1"
            title={null}
            suspenseFallback={<atoms.NotebookIconPlaceholder />}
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
            suspenseFallback={<atoms.TopbarPlaceholder />}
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
