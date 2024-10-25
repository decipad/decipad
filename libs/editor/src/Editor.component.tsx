import { UploadFile } from '@decipad/editor-attachments';
import { BlockLengthSynchronizationProvider } from '@decipad/editor-components';
import type { MyEditor, MyValue } from '@decipad/editor-types';
import {
  CategoriesContextProvider,
  EditorBlockParentRefProvider,
  EditorReadOnlyContext,
} from '@decipad/react-contexts';
import { useCanUseDom, useWindowListener } from '@decipad/react-utils';
import { EditorLayout, EditorPlaceholder, LoadingFilter } from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import { Plate, PlateContent } from '@udecode/plate-common';
import type { FC, PropsWithChildren, ReactNode, RefObject } from 'react';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { BaseEditor } from 'slate';
import { Editor as SlateEditor, Scrubber } from 'slate';
import type { ReactEditor } from 'slate-react';
import { useDebouncedCallback } from 'use-debounce';
import { CursorOverlay, RemoteAvatarOverlay, Tooltip } from './components';
import { DndPreview } from './components/DndPreview/DndPreview';
import { useAutoAnimate } from './hooks';
import { editorOnCopy } from './utils/editorOnCopy';
import { editorOnPaste } from './utils/editorOnPaste';
import { useWriteLock } from './utils/useWriteLock';
import { useComputer } from '@decipad/editor-hooks';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { tdMaxWidth } from 'libs/ui/src/styles/table';

export interface EditorProps {
  notebookId: string;
  workspaceId?: string;
  loaded: boolean;
  readOnly: boolean;
  editor?: MyEditor;
  children?: ReactNode;
  titleEditor: JSX.Element;
}

const SCRUBBED = '[scrubbed]';

Scrubber.setScrubber((key, value) => {
  if (key.startsWith('_') || key === 'window') {
    return SCRUBBED;
  }
  if (value === globalThis) {
    return SCRUBBED;
  }
  return value;
});

const InsidePlate = ({
  containerRef,
  children,
}: EditorProps & {
  containerRef: RefObject<HTMLDivElement>;
}) => (
  <>
    <Tooltip />
    <ErrorBoundary fallback={<></>}>
      <CursorOverlay containerRef={containerRef} />
    </ErrorBoundary>
    <ErrorBoundary fallback={<></>}>
      <RemoteAvatarOverlay containerRef={containerRef} />
    </ErrorBoundary>
    <ErrorBoundary fallback={<></>}>
      <DndPreview />
    </ErrorBoundary>
    {children}
  </>
);

const Filters = () => {
  const controller = useNotebookWithIdState((s) => s.editor);
  if (!controller) return <></>;
  const [children, setChildren] = useState(controller.children);

  // HACK replace this!
  useEffect(() => {
    setTimeout(() => {
      setChildren(controller.children);
    }, 100);
  });

  const filters = children.flatMap((child) => {
    if (child.type !== 'tab') return [];
    return child.children.flatMap((grandchild) => {
      if (grandchild.type !== 'integration-block') return [];
      return grandchild.filters || [];
    });
  });

  // loop over tabs
  return (
    <div
      style={{
        maxWidth: 620,
        margin: '0 auto',
      }}
    >
      {filters.map((filter) => {
        return (
          <div
            style={{
              display: 'inline-block',
              marginRight: '10px',
              marginBottom: '10px',
              background: 'red',
            }}
          >
            <span style={{ display: 'inline-block', padding: 5 }}>
              {filter.filterName}
            </span>
            <span style={{ background: 'blue' }}>{filter.value}</span>
          </div>
        );
      })}
    </div>
  );
};

export const Editor: FC<PropsWithChildren<EditorProps>> = (props) => {
  const { editor, readOnly, workspaceId, notebookId, children } = props;

  //
  // It's important we don't run this in a useEffect.
  // Because, React will render before the useEffect can run.
  // At which point we will crash if the children make any assumptions.
  //
  // Like this, we can run normalizations on load.
  // And this component will no re-render when user is simply editing.
  //
  if (editor != null) {
    SlateEditor.normalize(editor as BaseEditor, { force: true });
  }

  //
  // Why do we need this?
  // - When you update `editor`, the component doesnt change state,
  // - because as react sees it, nothing much changed. So it will not re-render
  // - the children.
  //
  // Like this, we can tell react that it really is a new component.
  //
  const [key, setKey] = useState(0);
  useEffect(() => {
    setKey((k) => k + 1);
  }, [editor]);

  const containerRef = useRef<HTMLDivElement>(null);
  const changeSubject = useNotebookWithIdState((s) => s.editorChanges);

  const onChange = useDebouncedCallback(
    useCallback(() => {
      // Make sure all components have been updated with the new change.
      changeSubject.next(undefined);
    }, [changeSubject]),
    0
  );

  useEffect(() => {
    console.log('change happening');
  }, [onChange]);

  const { isWritingLocked, lockWriting } = useWriteLock(editor as ReactEditor);
  const { onRefChange } = useAutoAnimate();
  const computer = useComputer();

  // When in read-mode, disallow any kind of drag & drop.
  useWindowListener(
    'dragstart',
    (e) => {
      if (readOnly) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  const canUseDom = useCanUseDom();

  if (!editor) {
    return <EditorPlaceholder />;
  }
  if (canUseDom) {
    window.dispatchEvent(new Event('hashchange'));
  }

  return (
    <EditorReadOnlyContext.Provider
      value={{ readOnly: readOnly || isWritingLocked, lockWriting }}
    >
      <LoadingFilter loading={isWritingLocked}>
        <EditorBlockParentRefProvider onRefChange={onRefChange}>
          <CategoriesContextProvider>
            <EditorLayout>
              {props.titleEditor}
              <div>
                <Filters />
              </div>
              <div ref={containerRef} className="relative">
                <BlockLengthSynchronizationProvider editor={editor}>
                  <Plate<MyValue>
                    key={key}
                    editor={editor}
                    onChange={onChange}
                    readOnly={
                      // Only respect write locks here and not the readOnly prop.
                      // Even if !readOnly, we never lock the entire editor but always keep some elements editable.
                      // The rest are controlled via EditorReadOnlyContext.
                      isWritingLocked
                    }
                    disableCorePlugins={{
                      history: true,
                    }}
                  >
                    <PlateContent
                      onCopy={(e) => editorOnCopy(e, editor)}
                      onPaste={(e) => editorOnPaste(e, editor, computer)}
                    />
                    <InsidePlate
                      {...props}
                      containerRef={containerRef}
                      children={children}
                    />
                    <UploadFile
                      workspaceId={workspaceId || ''}
                      notebookId={notebookId}
                    />
                  </Plate>
                </BlockLengthSynchronizationProvider>
              </div>
            </EditorLayout>
          </CategoriesContextProvider>
        </EditorBlockParentRefProvider>
      </LoadingFilter>
    </EditorReadOnlyContext.Provider>
  );
};
