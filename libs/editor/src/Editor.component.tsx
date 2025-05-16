import { UploadFile } from '@decipad/editor-attachments';
import type { MyEditor, MyValue } from '@decipad/editor-types';
import {
  EditorBlockParentRefProvider,
  EditorReadOnlyContext,
} from '@decipad/react-contexts';
import { useCanUseDom, useWindowListener } from '@decipad/react-utils';
import { EditorLayout, EditorPlaceholder, LoadingFilter } from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import { Plate, PlateContent } from '@udecode/plate-common';
import type { FC, PropsWithChildren, ReactNode, RefObject } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { blockSelectionStore } from '@udecode/plate-selection';
import { useNotebookRoute } from '@decipad/routing';
import { createSerializer } from '@decipad/notebook-tabs';
import { handleQueryParamsChanges } from 'libs/notebook-tabs/src/params/handleQueryParamsChanges';

export interface EditorProps {
  workspaceId: string;
  readOnly: boolean;
  editor: MyEditor;
  children?: ReactNode;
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

export const Editor: FC<PropsWithChildren<EditorProps>> = (props) => {
  const { editor, readOnly, workspaceId, children } = props;
  const { notebookId } = useNotebookRoute();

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
  const [changeSubject, controller, setContextItem, deleteContextItem] =
    useNotebookWithIdState(
      (s) =>
        [
          s.editorChanges,
          s.controller,
          s.setContextItem,
          s.deleteContextItem,
        ] as const
    );
  const computer = useComputer();

  const serializer = useMemo(() => {
    if (computer == null || controller == null) return undefined;

    return createSerializer(computer, controller);
  }, [computer, controller]);

  const onChange = useDebouncedCallback(
    useCallback(async () => {
      const fullDoc = (await serializer?.getFullDoc())?.join('\n\n').trim();
      const variables = (await serializer?.getVariables())?.join('\n\n').trim();

      // Replace all exprRef_(id) occurrences with their results from the computer
      const replaceExprRefs = (
        text: string | undefined
      ): string | undefined => {
        if (!text) return text;

        // Regular expression to match exprRef_ID patterns
        const exprRefRegex = /exprRef_([a-zA-Z0-9_-]{21})/g;

        // Replace each match with the result from the computer
        return text.replace(exprRefRegex, (match, id) => {
          try {
            const result = computer.getBlockIdResult(id);
            if (result && result.result) {
              return String(result.result.value);
            }
          } catch (error) {
            console.error(`Error getting result for block ${id}:`, error);
          }
          return match; // Return original if we can't get the result
        });
      };

      // Apply the replacement to both fullDoc and variables
      const processedFullDoc = replaceExprRefs(fullDoc);
      const processedVariables = replaceExprRefs(variables);

      setContextItem(
        'notebook-context',
        [`# Notebook Content`, `${processedFullDoc}`].join('\n\n')
      );

      if (variables)
        setContextItem(
          'variables',
          [
            `# Variables available in this notebook`,
            `${processedVariables}`,
          ].join('\n\n')
        );

      // Make sure all components have been updated with the new change.
      changeSubject.next(undefined);
    }, [changeSubject, computer, serializer, setContextItem]),
    0
  );

  useEffect(() => {
    const timeout = setTimeout(() => onChange(), 1000);

    // Handle query params changes
    handleQueryParamsChanges(() => {
      setTimeout(() => onChange(), 100);
    });

    return () => {
      clearTimeout(timeout);
      deleteContextItem('notebook-context');
      deleteContextItem('variables');
    };
  }, [deleteContextItem, onChange]);

  const { isWritingLocked, lockWriting } = useWriteLock(editor as ReactEditor);
  const { onRefChange } = useAutoAnimate();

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
          <EditorLayout>
            <div
              ref={containerRef}
              className="relative"
              onClick={(e) => {
                if (
                  e.target instanceof HTMLElement &&
                  e.target.classList.contains('slate-start-area')
                ) {
                  editor.deselect();
                  blockSelectionStore.set.selectedIds(new Set());
                }
              }}
            >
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
                <UploadFile workspaceId={workspaceId} notebookId={notebookId} />
              </Plate>
            </div>
          </EditorLayout>
        </EditorBlockParentRefProvider>
      </LoadingFilter>
    </EditorReadOnlyContext.Provider>
  );
};
