import { FC, Suspense } from 'react';
import { SidebarComponent, useNotebookMetaData } from '@decipad/react-contexts';
import { useActiveEditor } from '@decipad/editor-hooks';

import AssistantChat from './AssistantChat';
import EditorSidebar from './EditorSidebar';
import Publishing from './Publishing';

import type { SidebarComponentProps } from './types';

type SidebarPropsWithoutEditor = Omit<SidebarComponentProps, 'editor'>;

const SidebarComponents: Record<SidebarComponent, FC<SidebarComponentProps>> = {
  ai: AssistantChat,
  'default-sidebar': EditorSidebar,
  publishing: Publishing,
};

/**
 * Renders the various components on the sidebar
 * Deciding which one to show to the user.
 */
const Sidebar: FC<SidebarPropsWithoutEditor> = (props) => {
  const [isOpen, component] = useNotebookMetaData((s) => [
    s.isSidebarOpen,
    s.sidebarComponent,
  ]);
  const editor = useActiveEditor(props.docsync);

  if (!isOpen || editor == null) {
    return null;
  }

  const SidebarComp = SidebarComponents[component];

  return (
    <Suspense>
      <SidebarComp {...props} editor={editor} />
    </Suspense>
  );
};

export default Sidebar;
