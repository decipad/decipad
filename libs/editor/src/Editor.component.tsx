import { useUploadDataPlugin } from '@decipad/editor-plugins';
import { EditorPlaceholder } from '@decipad/ui';
import { Plate } from '@udecode/plate';
import { MyEditor, MyValue } from '@decipad/editor-types';
import * as components from './components';

export interface EditorProps {
  notebookId: string;
  loaded: boolean;
  readOnly: boolean;
  editor: MyEditor;
}

const InsidePlate = ({ notebookId, editor }: EditorProps) => {
  // upload / fetch data
  const {
    startUpload,
    uploadState,
    clearAll: clearAllUploads,
  } = useUploadDataPlugin({ editor });

  return (
    <>
      <components.Tooltip />
      <components.DropFile
        editor={editor}
        startUpload={startUpload}
        notebookId={notebookId}
      />
      <components.UploadDialogue
        uploadState={uploadState}
        clearAll={clearAllUploads}
      />
    </>
  );
};

export const Editor = (props: EditorProps) => {
  const { loaded, editor } = props;
  // Cursor remote presence
  // useCursors(editor);

  if (!loaded || !editor) {
    return <EditorPlaceholder />;
  }

  return (
    <Plate<MyValue> editor={editor}>
      <InsidePlate {...props} />
    </Plate>
  );
};
