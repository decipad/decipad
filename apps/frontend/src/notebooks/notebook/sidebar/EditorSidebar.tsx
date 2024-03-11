import { EditorSidebar as UIEditorSidebar } from '@decipad/editor-components';
import { FC } from 'react';
import { SidebarComponentProps } from './types';

const EditorSidebar: FC<SidebarComponentProps> = ({
  editor,
  workspacePlan,
}) => {
  return <UIEditorSidebar editor={editor} workspacePlan={workspacePlan} />;
};

export default EditorSidebar;
