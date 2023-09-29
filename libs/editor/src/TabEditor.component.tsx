import { ComponentProps, FC } from 'react';
import { Editor } from './Editor.component';
import { EditorBlock, EditorTitle } from '@decipad/ui';
import { EditorController } from '@decipad/notebook-tabs';
import { Editable, Slate } from 'slate-react';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { EditorIdContext } from '@decipad/react-contexts';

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
  const { tab } = useRouteParams(notebooks({}).notebook);

  const subEditorIndex =
    tab != null ? controller.SubEditors.findIndex((v) => v.id === tab) : 0;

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
          <Slate
            key={tab}
            editor={controller.TitleEditor}
            initialValue={controller.TitleEditor.children}
          >
            <Editable
              readOnly={readOnly}
              renderElement={(props) => {
                if (!('type' in props.element))
                  throw new Error('type should be present');
                if (props.element.type) {
                  return (
                    <EditorBlock
                      {...props.attributes}
                      blockKind="title"
                      data-testId="notebook-title"
                    >
                      <EditorTitle>{props.children}</EditorTitle>
                    </EditorBlock>
                  );
                }
                throw new Error('Title editor should contian nothing else');
              }}
            />
          </Slate>
        }
      />
    </EditorIdContext.Provider>
  );
};
