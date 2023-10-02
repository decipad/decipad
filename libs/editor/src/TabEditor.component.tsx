import { ComponentProps, FC, useEffect } from 'react';
import { Editor } from './Editor.component';
import { EditorController } from '@decipad/notebook-tabs';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { EditorIdContext } from '@decipad/react-contexts';
import { TitleEditor } from './TitleEditor.component';
import { useNavigate } from 'react-router-dom';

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
  const { tab, notebook } = useRouteParams(notebooks({}).notebook);
  const nav = useNavigate();

  const subEditorIndex =
    tab != null ? controller.SubEditors.findIndex((v) => v.id === tab) : 0;

  useEffect(() => {
    if (
      tab != null &&
      controller.SubEditors.find((e) => e.id === tab) == null
    ) {
      // We are pointing to an invalid tab. Lets go to the first one.

      nav(
        `${notebooks({}).notebook({ notebook }).$}/${
          controller.SubEditors[0].id
        }`
      );
    }
  }, [controller.SubEditors, nav, notebook, tab]);

  if (subEditorIndex === -1) {
    <>Loading...</>;
  }

  const subEditor = controller.SubEditors[subEditorIndex];

  return (
    <EditorIdContext.Provider value={notebookId}>
      <Editor
        key={tab}
        notebookId={notebookId}
        workspaceId={workspaceId}
        readOnly={readOnly}
        loaded={loaded}
        editor={subEditor}
        tabIndex={subEditorIndex}
        titleEditor={
          <TitleEditor
            tab={tab}
            editor={controller.TitleEditor}
            initialValue={controller.TitleEditor.children}
            readOnly={readOnly}
          />
        }
      />
    </EditorIdContext.Provider>
  );
};
