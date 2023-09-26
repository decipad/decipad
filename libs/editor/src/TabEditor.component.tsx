import { ComponentProps, FC } from 'react';
import { Editor } from './Editor.component';
import { EditorTitle } from '@decipad/ui';
import { EditorController } from '@decipad/notebook-tabs';
import { Editable, Slate } from 'slate-react';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';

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
      key={tab}
      notebookId={notebookId}
      workspaceId={workspaceId}
      readOnly={readOnly}
      loaded={loaded}
      editor={subEditor}
      tabIndex={tab}
      titleEditor={
        <Slate
          editor={controller.TitleEditor}
          initialValue={[controller.children[0]]}
        >
          <Editable
            renderElement={(props) => {
              if (props.element.type) {
                return (
                  <div style={{ zIndex: 99 }} {...props.attributes}>
                    <EditorTitle>{props.children}</EditorTitle>
                  </div>
                );
              }
              throw new Error('Title editor should contian nothing else');
            }}
          />
        </Slate>
      }
    />
  );
};
