import {
  MyEditor,
  MyPlatePlugin,
  MyValue,
  useTEditorRef,
} from '@decipad/editor-types';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { createPlugins, Plate } from '@udecode/plate';
import { FC, memo, ReactNode, useContext, useEffect, useState } from 'react';
import { createSubEditor } from './subeditor/createSubEditor';
import { SubEditorContext } from './subeditor/SubEditorContext';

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

  const parentEventHandler = useContext(SubEditorContext);

  const [editor] = useState(() =>
    createSubEditor(
      parentEditor,
      id,
      {
        plugins: createPlugins<MyValue, MyEditor>(extraPlugins ?? []),
      },
      parentEventHandler
    )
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
