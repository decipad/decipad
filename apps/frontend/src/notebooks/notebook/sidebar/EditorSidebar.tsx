import { EditorSidebar as EditorComponentSidebar } from '@decipad/editor-components';
import type { FC } from 'react';
import type { SidebarComponentProps } from './types';

const EditorSidebar: FC<SidebarComponentProps> = ({ editor }) => {
  return <EditorComponentSidebar editor={editor} />;
};

export default EditorSidebar;
