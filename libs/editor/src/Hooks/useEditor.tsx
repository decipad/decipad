import { Subject, Subscription, of, combineLatest } from 'rxjs';
import { delay, switchMap } from 'rxjs/operators';
import { produce } from 'immer';
import { isCollapsed } from '@udecode/slate-plugins';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { HistoryEditor } from 'slate-history';
import { Node, Editor, Range, Text } from 'slate';
import { ReactEditor } from 'slate-react';
import { dequal } from 'dequal';
import { PadEditor } from '@decipad/runtime';
import { makeResultsContextValue, ResultsContextValue } from '@decipad/ui';
import {
  ComputePanic,
  ComputeRequest,
  ComputeResponse,
  makeComputer,
} from '@decipad/language';
import { RuntimeContext } from '../Contexts/Runtime';

interface IUseRuntimeEditor {
  padId: string;
  editor: ReactEditor | null;
  setValue: React.Dispatch<React.SetStateAction<Node[] | null>>;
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

// Figure out if the compute response is an error (IE it needs to be shown to the user instantly)
const isError = (
  response: ComputeResponse | ComputePanic,
  currentBlockId?: string | null
) => {
  if (response.type === 'compute-panic') return true;

  const updateUnderCursor = response.updates.find(
    (upd) => upd.blockId === currentBlockId
  );

  if (updateUnderCursor == null) return false;

  return (
    updateUnderCursor.isSyntaxError ||
    updateUnderCursor.results.some(
      ({ valueType }) => valueType.errorCause != null
    )
  );
};

// Will be removed if we start using our own state management
function ghostApply(editor: ReactEditor, applier: () => void) {
  Editor.withoutNormalizing(editor, () => {
    if (HistoryEditor.isHistoryEditor(editor)) {
      HistoryEditor.withoutSaving(editor, applier);
    } else {
      applier();
    }
  });
}

export const useEditor = ({ padId, editor, setValue }: IUseRuntimeEditor) => {
  const { runtime } = useContext(RuntimeContext);
  const [padEditor, setPadEditor] = useState<PadEditor | null>(null);
  const [results, setResults] = useState<ResultsContextValue>(
    makeResultsContextValue
  );

  const [evaluationRequests] = useState(() => new Subject<ComputeRequest>());

  // Create a padEditor
  useEffect(() => {
    const padEditor = runtime?.startPadEditor(padId) ?? null;
    setPadEditor(padEditor);

    return () => {
      setPadEditor(null);
      padEditor?.stop();
    };
  }, [runtime, padId]);

  // Plug the padEditor and the editor
  useEffect(() => {
    let sub: Subscription;

    if (editor != null && padEditor != null) {
      sub = padEditor.slateOps().subscribe((ops) => {
        ghostApply(editor, () => {
          for (const op of ops) {
            editor.apply(op);
          }
        });
      });

      setValue(padEditor.getValue());
    }

    return () => sub?.unsubscribe();
  }, [editor, padEditor, setValue]);

  // Get some computation results based on evaluation requests
  useEffect(() => {
    if (padEditor == null || editor == null) return;

    const computeResults = evaluationRequests.pipe(
      // Debounce to give React an easier time
      // throttleTime(100),
      makeComputer()
    );

    const debouncedResults = combineLatest([
      computeResults,
      evaluationRequests,
    ]).pipe(
      // When the result is an error, delay it for a tiny bit.
      // And when the cursor moved to a new block, evaluate the previous instantly
      switchMap(([response, { cursorPos }]) => {
        const blockId = cursorPos?.[0];
        if (isError(response, blockId)) {
          return of([response, cursorPos] as const).pipe(delay(2000));
        } else {
          return of([response, cursorPos] as const);
        }
      })
    );

    const sub = debouncedResults.subscribe(([res, cursor]) => {
      try {
        if (res.type === 'compute-panic') {
          alert('Something has gone horribly wrong. ' + res.message ?? '');
          return;
        }

        setResults(
          produce((ctx) => {
            ctx.cursor = cursor ?? null;

            for (const update of res.updates) {
              const { blockId } = update;

              if (!dequal(ctx.blockResults[blockId], update)) {
                ctx.blockResults[blockId] = update;
              }
            }
          })
        );
      } catch (err) {
        console.error(err);
      }
    });

    return () => {
      sub.unsubscribe();
    };
  }, [evaluationRequests, editor, padEditor, runtime]);

  const onChangeLanguage = useCallback(
    ([value]: Node[]) => {
      if (editor == null || padEditor == null) {
        return;
      }

      const ops = editor.operations;
      if (ops && ops.length && padEditor) {
        padEditor.sendSlateOperations(ops);
      }

      const codeBlocks = (value.children as any[]).filter(
        (c) => c.type === 'code_block'
      );

      evaluationRequests.next({
        cursorPos: getCursorPos(editor),
        // Subscribe to results in all blocks
        subscriptions: codeBlocks.map((b) => b.id),
        program: codeBlocks.map((block) => ({
          id: block.id,
          source: block.children[0].text,
        })),
      });
    },
    [editor, padEditor, evaluationRequests]
  );

  return { onChangeLanguage, results };
};
