import { ComponentProps, FC } from 'react';
import { Editor } from './Editor.component';
import { EditorController } from '@decipad/notebook-tabs';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { Plate } from '@udecode/plate';
import { TitleEditorValue } from '@decipad/editor-types';

type TabEditorComponentProps = Omit<
  ComponentProps<typeof Editor>,
  'editor' | 'tabIndex' | 'titleEditor'
> & {
  controller: EditorController;
};

/**
 * We should initialize all tab editors first of all.
 * and then render them instead of doing this here.
 */

export const TabEditorComponent: FC<TabEditorComponentProps> = ({
  controller,
  readOnly,
  notebookId,
  workspaceId,
  loaded,
}) => {
  const { tab: _tab } = useRouteParams(notebooks({}).notebook);
  const tab = _tab ?? 0;

  const subEditor = controller.SubEditors[tab];

  if (!subEditor) {
    <>Loading...</>;
  }

  return (
    <Editor
      notebookId={notebookId}
      workspaceId={workspaceId}
      readOnly={readOnly}
      loaded={loaded}
      editor={subEditor}
      tabIndex={tab}
      titleEditor={<Plate<TitleEditorValue> editor={controller.TitleEditor} />}
    />
  );
};
