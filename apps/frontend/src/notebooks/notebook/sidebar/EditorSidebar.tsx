import { EditorSidebar as EditorComponentSidebar } from '@decipad/editor-components';
import { EditorController } from '@decipad/notebook-tabs';
import { useMemo, type FC } from 'react';
import type { SidebarComponentProps } from './types';
import { useNotebookStateAndActions } from '../hooks';
import { useActiveEditor } from '@decipad/editor-hooks';

const EditorSidebar: FC<SidebarComponentProps> = (props) => {
  const actions = useNotebookStateAndActions();

  const formattingTabProps = useMemo(
    () => ({
      numberFormatting: actions.numberFormatting,
      setNumberFormatting: actions.setNumberFormatting,
    }),
    [actions.numberFormatting, actions.setNumberFormatting]
  );

  const editor = useActiveEditor();

  if (props.docsync == null || editor == null) {
    return null;
  }

  return (
    <EditorComponentSidebar
      {...props}
      controller={props.docsync as unknown as EditorController}
      formattingTabProps={formattingTabProps}
      editor={editor}
    />
  );
};

export default EditorSidebar;
