import {
  MyEditor,
  MyPlatePlugin,
  MyValue,
  useTEditorRef,
} from '@decipad/editor-types';
import { EditorReadOnlyContext } from '@decipad/react-contexts';
import { createPlugins, Plate } from '@udecode/plate';
import { FC, memo, ReactNode, useContext, useState } from 'react';
import { createSubEditor } from './subeditor/createSubEditor';

interface SubEditorProps {
  id: string;
  extraPlugins: MyPlatePlugin[];
}

export const SubEditorInternal: FC<SubEditorProps> = ({ id, extraPlugins }) => {
  const parentEditor = useTEditorRef();

  const [editor] = useState(() =>
    createSubEditor(parentEditor, id, {
      plugins: subEditorPlugins(extraPlugins),
    })
  );

  const { readOnly } = useContext(EditorReadOnlyContext);

  return (
    <Plate<MyValue>
      id={id}
      editor={editor}
      editableProps={{ readOnly }}
      disableCorePlugins
    />
  );
};

export const SubEditor: FC<
  SubEditorProps & { childToRenderSoAsToAvoidPlateCrash: ReactNode }
> = memo(({ childToRenderSoAsToAvoidPlateCrash, ...props }) => (
  <span contentEditable={false}>
    <span style={{ display: 'none' }}>
      {childToRenderSoAsToAvoidPlateCrash}
    </span>
    <SubEditorInternal key={props.id} {...props} />
  </span>
));

export const subEditorPlugins = (extraPlugins: MyPlatePlugin[]) =>
  createPlugins<MyValue, MyEditor>(
    [{ key: 'subeditor-root', isElement: true, isLeaf: true }, ...extraPlugins],
    {
      components: {
        'subeditor-root': ({ attributes, children, element }) => {
          if (!element) {
            throw new Error('Subeditor root is not a leaf');
          }

          return (
            <span data-subeditor={'true'} {...attributes}>
              {children}
            </span>
          );
        },
      },
    }
  );
