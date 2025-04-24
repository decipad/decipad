import { useActiveEditor } from '@decipad/editor-hooks';
import { useNotebookMetaData } from '@decipad/react-contexts';
import type { FC } from 'react';
import { Suspense } from 'react';
import { useNotebookWithIdState } from '@decipad/notebook-state';

import EditorSidebar from './EditorSidebar';
import { useNotebookRoute } from '@decipad/routing';

/**
 * Renders the various components on the sidebar
import { useNotebookWithIdState } from '@decipad/notebook-state';
 * Deciding which one to show to the user.
 */
const Sidebar: FC<{ workspaceId: string }> = ({ workspaceId }) => {
  const [component, setSidebar] = useNotebookMetaData((s) => [
    s.sidebarComponent,
    s.setSidebar,
  ]);

  const { notebookId } = useNotebookRoute();

  const [dataDrawerMode, docsync] = useNotebookWithIdState(
    (s) => [s.dataDrawerMode, s.editor] as const
  );

  const editor = useActiveEditor();

  if (
    component.type === 'closed' ||
    component.type === 'navigation-sidebar' ||
    editor == null
  ) {
    return null;
  }

  if (
    component.type === 'formula-helper' &&
    dataDrawerMode.type !== 'edit' &&
    dataDrawerMode.type !== 'create'
  ) {
    setSidebar({ type: 'closed' });
  }

  return (
    <>
      <Suspense>
        <EditorSidebar
          docsync={docsync}
          notebookId={notebookId}
          workspaceId={workspaceId}
        />
      </Suspense>
    </>
  );
};

export default Sidebar;
