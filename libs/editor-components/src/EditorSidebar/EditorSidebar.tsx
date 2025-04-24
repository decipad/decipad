import { type MyEditor } from '@decipad/editor-types';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { EditorSidebar as UIEditorSidebar } from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import type { FC } from 'react';
import { FormattingTab } from '../FormattingTab';
import { assert } from '@decipad/utils';
import { FormattingTabProps } from '../FormattingTab/FormattingTab';

interface EditorSidebarProps {
  editor: MyEditor;
  formattingTabProps: Omit<FormattingTabProps, 'editor'>;
}

export const EditorSidebar: FC<EditorSidebarProps> = ({
  editor,
  formattingTabProps,
}) => {
  const notebookMetaData = useNotebookMetaData();
  assert(notebookMetaData.sidebarComponent.type === 'default-sidebar');

  return (
    <ErrorBoundary fallback={<></>}>
      <UIEditorSidebar>
        <FormattingTab editor={editor} {...formattingTabProps} />
      </UIEditorSidebar>
    </ErrorBoundary>
  );
};
