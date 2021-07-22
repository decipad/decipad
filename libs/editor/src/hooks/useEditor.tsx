import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { isCollapsed } from '@udecode/slate-plugins';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { HistoryEditor } from 'slate-history';
import { Node, Editor, Range, Text } from 'slate';
import { dequal } from 'dequal';
import { captureException } from '@sentry/react';
import { SyncEditor } from '@decipad/docsync';
import { makeResultsContextValue, ResultsContextValue } from '@decipad/ui';
import { ComputeRequest, makeComputer } from '@decipad/language';
import { DocSyncContext } from '../contexts/DocSync';

interface IUseDocSyncEditor {
  padId: string;
  editor: Editor | null;
  setValue: React.Dispatch<React.SetStateAction<Node[] | undefined>>;
}

interface SlateNode {
  type: string;
  children?: SlateNode[];
  text?: string;
  id: string;
}

export function offsetToLineNumber(codeText: string, offset: number) {
  const cumulativeSum = (
    (sum) => (value: number) =>
      (sum += value)
  )(0);

  const lines = codeText
    .split('\n')
    .map((line) => line.length)
    .map(cumulativeSum)
    .map((line, i) => line + i);

  let c = offset;
  let foundLine = lines.length + 1;
  lines.forEach((line: number) => {
    if (c > line) return;
    c -= line;
    foundLine--;
  });

  return foundLine;
}

type CursorPos = [string, number];

function getCursorPos(editor: Editor): CursorPos | null {
  const { selection } = editor;

  if (selection && isCollapsed(selection)) {
    const cursor = Range.start(selection);

    const [parentNode] = Editor.parent(editor, cursor) as any;
    const [node] = Editor.node(editor, cursor);

    const isCodeBlock = parentNode.type === 'code_block';

    if (isCodeBlock && Text.isText(node)) {
      const foundLine = offsetToLineNumber(node.text, cursor.offset);

      return [parentNode.id, foundLine];
    }
  }

  return null;
}

// Will be removed if we start using our own state management
function ghostApply(editor: Editor, applier: () => void) {
  Editor.withoutNormalizing(editor, () => {
    if (HistoryEditor.isHistoryEditor(editor)) {
      HistoryEditor.withoutSaving(editor, applier);
    } else {
      applier();
    }
  });
}

export const useEditor = ({ padId, editor, setValue }: IUseDocSyncEditor) => {
  const { docsync } = useContext(DocSyncContext);
  const [syncEditor, setSyncEditor] = useState<SyncEditor | null>(null);
  const [results, setResults] = useState<ResultsContextValue>(
    makeResultsContextValue
  );

  const [evaluationRequests] = useState(
    () => new Subject<[ComputeRequest, CursorPos | null]>()
  );

  // Create a padEditor
  useEffect(() => {
    const syncEditor = docsync?.edit(padId) ?? null;
    setSyncEditor(syncEditor);

    return () => {
      setSyncEditor(null);
      syncEditor?.stop();
    };
  }, [docsync, padId]);

  // Plug the padEditor and the editor
  useEffect(() => {
    let sub: Subscription;

    if (editor != null && syncEditor != null) {
      sub = syncEditor.slateOps().subscribe((ops) => {
        ghostApply(editor, () => {
          for (const op of ops) {
            editor.apply(op);
          }
        });
      });

      const value = syncEditor.getValue();
      setValue(value);
    }

    return () => sub?.unsubscribe();
  }, [editor, syncEditor, setValue]);

  // Get some computation results based on evaluation requests
  useEffect(() => {
    if (syncEditor == null || editor == null) return;

    const sub = evaluationRequests
      .pipe(
        // Debounce to give React an easier time
        debounceTime(100),
        makeComputer()
      )
      // Catch all errors here
      .subscribe({
        next: ([res, cursor]) => {
          if (res.type === 'compute-panic') {
            setResults(makeResultsContextValue());
            captureException(new Error(res.message));
          } else {
            setResults((ctx) => {
              const blockResultsKv = res.updates.map((newResult) => {
                const { blockId } = newResult;
                const previousResult = ctx.blockResults[blockId];

                // Stabilize newResult here -- it'll be equal but not ===
                // Don't trigger a re-render for results tables and whatnot
                const value = dequal(previousResult, newResult)
                  ? previousResult
                  : newResult;

                return [newResult.blockId, value];
              });

              return {
                cursor: cursor ?? null,
                blockResults: Object.fromEntries(blockResultsKv),
              };
            });
          }
        },
        error: captureException,
      });

    return () => {
      sub.unsubscribe();
    };
  }, [evaluationRequests, editor, syncEditor, docsync]);

  const onChangeLanguage = useCallback(
    (value: SlateNode[]) => {
      if (editor == null || syncEditor == null) {
        return;
      }

      const ops = editor.operations;
      if (!ops || ops.length === 0) {
        return;
      }

      console.log('operations', ops);

      editor.operations = [];
      syncEditor.sendSlateOperations(ops);

      const codeBlocks = value.filter((node) => node.type === 'code_block');

      const program = codeBlocks.map((block) => ({
        id: block.id,
        source: getCodeFromBlock(block),
      }));

      evaluationRequests.next([
        {
          // Subscribe to results in all blocks
          subscriptions: codeBlocks.map((b) => b.id),
          program,
        },
        getCursorPos(editor),
      ]);

      setValue(value as Node[]);
    },
    [editor, syncEditor, evaluationRequests, setValue]
  );

  return { onChangeLanguage, results };
};

function getCodeFromBlock(block: SlateNode): string {
  if (block.text) {
    return block.text;
  }

  return (block.children || []).map(getCodeFromBlock).join('\n');
}
