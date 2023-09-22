import { EditorController, useTabs } from '@decipad/editor-types';
import { ComponentProps, FC, useState } from 'react';
import { Editor } from './Editor.component';
import { InitialSelection } from 'libs/notebook/src/InitialSelection';
import { EditorTitle, p16Bold } from '@decipad/ui';
import { Editable, Slate, withReact } from 'slate-react';
import { createEditor } from 'slate';

type TabEditorComponentProps = Omit<ComponentProps<typeof Editor>, 'editor'> & {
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
  const [myTab, setMyTab] = useState(0);

  const subEditor = controller.SubEditors[myTab];

  const tabs = useTabs(controller);

  const [titleEditor] = useState(() => {
    const editor = withReact(createEditor());

    const { apply, onChange } = editor;

    editor.apply = (e) => {
      if (e.type !== 'set_selection') {
        e.IS_LOCAL = true;
        controller.apply(e);
      }
      apply(e);
    };

    editor.onChange = () => {
      controller.onChange();
      onChange();
    };

    return editor;
  });

  if (!subEditor) {
    <>Loading...</>;
  }

  return (
    <>
      <Editor
        key={subEditor.id}
        notebookId={notebookId}
        workspaceId={workspaceId}
        readOnly={readOnly}
        loaded={loaded}
        editor={subEditor}
        tabIndex={myTab}
        titleEditor={
          <Slate editor={titleEditor} initialValue={[controller.children[0]]}>
            <Editable
              renderElement={(props) => {
                if (props.element.type) {
                  return (
                    <div style={{ zIndex: 99 }} {...props.attributes}>
                      <EditorTitle>{props.children}</EditorTitle>
                    </div>
                  );
                }
              }}
            />
          </Slate>
        }
      ></Editor>
      <div
        css={{
          position: 'fixed',
          bottom: 100,
          left: 100,
          zIndex: 9999,
          padding: '16px 48px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          border: '2px solid #DDDDDD',
          borderRadius: '16px',
          cursor: 'pointer',
          ...p16Bold,
        }}
      >
        <div
          css={{
            display: 'flex',
            gap: '16px',
          }}
        >
          {tabs.map((t, i) => (
            <div key={t.id} onClick={() => setMyTab(i)}>
              {t.name}
            </div>
          ))}
        </div>
        <div onClick={() => controller.CreateTab()}>Create Tab</div>
      </div>
    </>
  );
};
