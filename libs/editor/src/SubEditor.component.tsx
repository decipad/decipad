import {
  MyEditor,
  MyPlatePlugin,
  MyValue,
  useTEditorRef,
} from '@decipad/editor-types';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { createPlugins, Plate } from '@udecode/plate';
import { FC, memo, ReactNode, useEffect, useState } from 'react';
import { createSubEditor } from './subeditor/createSubEditor';

interface SubEditorProps {
  id: string;
  extraPlugins?: MyPlatePlugin[];
  /** Override useIsEditorReadOnly() for this subeditor */
  editable?: boolean;
}

export const SubEditorInternal: FC<SubEditorProps> = ({
  id,
  extraPlugins,
  editable,
}) => {
  const parentEditor = useTEditorRef();

  const [editor] = useState(() =>
    createSubEditor(parentEditor, id, {
      plugins: createPlugins<MyValue, MyEditor>(extraPlugins ?? []),
    })
  );

  useEffect(() => {
    return () => editor.destroy();
  }, [editor]);

  const globalEditable = !useIsEditorReadOnly();

  return (
    <Plate<MyValue>
      id={id}
      editor={editor}
      editableProps={{ readOnly: !(editable ?? globalEditable) }}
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
