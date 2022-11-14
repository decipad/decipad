import {  MyEditor,  MyValue,   useTEditorRef} from '@decipad/editor-types';
import {  EditorChangeContextProvider,  EditorReadOnlyContext} from '@decipad/react-contexts';
import { thro } from '@decipad/utils';
import {
  createPlateEditor,
  createPlugins,
  ELEMENT_PARAGRAPH, Plate
} from '@udecode/plate';
import {
  FC,
  memo,
  ReactNode,
  useCallback,
  useContext, useMemo,
  useState
} from 'react';
import { Subject } from 'rxjs';
import { useSyncSubEditor } from './useSyncSubEditor';

interface SubEditorProps {
  id: string;
}

export const SubEditorInternal: FC<SubEditorProps> = ({ id}) => {
  const parentEditor = useTEditorRef();

  const [editor] = useState(() => {
    return createPlateEditor<MyValue>({ plugins: subEditorPlugins() });
  });

  const parentSyncReady = useSyncSubEditor(parentEditor, editor, id);

  const [changeSubject] = useState(() => new Subject<undefined>());
  const onChange = useCallback(() => {
    // Make sure all components have been updated with the new change.
    setTimeout(() => {
      changeSubject.next(undefined);
    });
  }, [changeSubject]);

  const { readOnly } = useContext(EditorReadOnlyContext);
  const readOnlyContext = useMemo(
    () => ({ readOnly, lockWriting: () => thro('cannot lock writing') }),
    [readOnly]
  );
  const plateProps = useMemo(
    () => ({
      editableProps: { readOnly: readOnlyContext.readOnly },
      onChange,
      editor,
    }),
    [readOnlyContext, onChange, editor]
  );

  if (!parentSyncReady) {
    return 'not ready lol'; // TODO not necessary, useSyncSubEditor doesnt need to useEffect
  }

  return (
    <EditorChangeContextProvider changeSubject={changeSubject}>
      <EditorReadOnlyContext.Provider value={readOnlyContext}>
        <Plate<MyValue> id={id} {...plateProps} />
      </EditorReadOnlyContext.Provider>
    </EditorChangeContextProvider>
  );
};

export const SubEditor: FC<SubEditorProps&{childToRenderSoAsToAvoidPlateCrash: ReactNode}> = memo(({ childToRenderSoAsToAvoidPlateCrash, ...props }) => (
  <span contentEditable={false}>
    <span style={{display: 'none'}}>{childToRenderSoAsToAvoidPlateCrash}</span>
    <SubEditorInternal key={props.id} {...props} />
  </span>
));

export const subEditorPlugins = () =>
  createPlugins<MyValue, MyEditor>([
    {
      key: ELEMENT_PARAGRAPH,
      isElement: true,
      isLeaf: true
    }
  ], {
    components: {
      [ELEMENT_PARAGRAPH]: ({ attributes, children, element }) => {
        if (!element) {
          throw new Error('Subeditor paragraph is not a leaf');
        }

        alert('Subeditor paragraph rendered!!!1');
        console.log({ attributes, children, element });

        return <p {...attributes}>{children}</p>;
      },
    },
  });
