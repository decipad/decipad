import { useUploadDataPlugin } from '@decipad/editor-plugins';
import {
  EditorChangeContextProvider,
  EditorReadOnlyContext,
} from '@decipad/react-contexts';
import { EditorPlaceholder, LoadingFilter } from '@decipad/ui';
import { RefObject, useCallback, useRef, useState } from 'react';
import { Plate } from '@udecode/plate';
import { MyEditor, MyValue } from '@decipad/editor-types';
import { Subject } from 'rxjs';
import { ReactEditor } from 'slate-react';
import * as components from './components';

export interface EditorProps {
  notebookId: string;
  loaded: boolean;
  readOnly: boolean;
  editor: MyEditor;
}

const InsidePlate = ({
  notebookId,
  editor,
  containerRef,
}: EditorProps & {
  containerRef: RefObject<HTMLDivElement>;
}) => {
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
      <components.CursorOverlay containerRef={containerRef} />
    </>
  );
};

/**
 * TODO: remove Plate.id after plate patch
 */
export const Editor = (props: EditorProps) => {
  const { loaded, editor, readOnly } = props;

  const [writeLockCount, setWriteLockCount] = useState(0);
  const lockWriting = useCallback(() => {
    setWriteLockCount((prevCount) => prevCount + 1);
    let locked = true;
    return () => {
      if (locked) {
        locked = false;
        setWriteLockCount((prevCount) => {
          const newCount = prevCount - 1;
          if (newCount === 0) {
            setTimeout(() => ReactEditor.focus(editor as ReactEditor), 0);
          }
          return newCount;
        });
      }
    };
  }, [editor]);

  // Cursor remote presence
  // useCursors(editor);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [changeSubject] = useState(() => new Subject<undefined>());
  const onChange = useCallback(() => {
    changeSubject.next(undefined);
  }, [changeSubject]);

  if (!loaded || !editor) {
    return <EditorPlaceholder />;
  }

  return (
    <EditorReadOnlyContext.Provider
      value={{ readOnly: readOnly || writeLockCount > 0, lockWriting }}
    >
      <EditorChangeContextProvider changeSubject={changeSubject}>
        <LoadingFilter loading={writeLockCount > 0}>
          <div ref={containerRef} style={{ position: 'relative' }}>
            <Plate<MyValue>
              editor={editor}
              id={editor.id}
              onChange={onChange}
              editableProps={{
                // Only respect write locks here and not the readOnly prop.
                // Even if !readOnly, we never lock the entire editor but always keep some elements editable.
                // The rest are controlled via EditorReadOnlyContext.
                readOnly: writeLockCount > 0,
              }}
            >
              <InsidePlate {...props} containerRef={containerRef} />
            </Plate>
          </div>
        </LoadingFilter>
      </EditorChangeContextProvider>
    </EditorReadOnlyContext.Provider>
  );
};
