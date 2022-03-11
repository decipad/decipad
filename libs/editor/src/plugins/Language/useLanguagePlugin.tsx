import { captureException } from '@sentry/react';
import { PlatePlugin, TDescendant } from '@udecode/plate';
import { dequal } from 'dequal';
import { ContextType, useEffect, useMemo, useState, useRef } from 'react';
import { BehaviorSubject, EMPTY, Subject } from 'rxjs';
import {
  concatMap,
  debounceTime,
  distinctUntilChanged,
  map,
  shareReplay,
} from 'rxjs/operators';
import { Editor, Node, NodeEntry, Transforms } from 'slate';

import { ComputeRequest } from '@decipad/language';
import {
  defaultResults,
  ResultsContext,
  ResultsContextItem,
} from '@decipad/react-contexts';
import { ProgramBlocksContextValue } from '@decipad/ui';

import { CodeErrorHighlight } from '../../components';
import { useComputer } from '../../contexts/Computer';
import { ELEMENT_CODE_LINE, ELEMENT_FETCH } from '../../elements';

import { hasSyntaxError } from './common';
import { delayErrors } from './delayErrors';
import { getCursorPos } from './getCursorPos';
import { getSyntaxErrorRanges } from './getSyntaxErrorRanges';
import { slateDocumentToComputeRequest } from './slateDocumentToComputeRequest';

interface UseLanguagePluginRet {
  languagePlugin: PlatePlugin;
  results: ContextType<typeof ResultsContext>;
}

interface IdentifiableBlock {
  type: string;
  id: string;
}

interface ParsedProgramBlock {
  id: string;
  index: number;
}

type ParsedProgramBlocks = ParsedProgramBlock[];

export const useLanguagePlugin = (): UseLanguagePluginRet => {
  const computer = useComputer();
  const [results, setResults] =
    useState<ContextType<typeof ResultsContext>>(EMPTY);

  const [computeRequests] = useState(() => new Subject<ComputeRequest>());
  const [cursors] = useState(() => new BehaviorSubject<string | null>(null));
  const previousResultRef = useRef<ResultsContextItem>(defaultResults);

  // Get some computation results based on evaluation requests
  useEffect(() => {
    const results$ = computeRequests.pipe(
      // Debounce to give React an easier time
      debounceTime(100),
      // Make sure the new request is actually different
      distinctUntilChanged((prevReq, req) => dequal(prevReq, req)),
      // Compute me some computes!
      concatMap((req) => computer.compute(req)),
      delayErrors({
        distinctCursor$: cursors.pipe(distinctUntilChanged()),
        getCursor: () => cursors.getValue(),
      }),
      map((res): ResultsContextItem => {
        if (res.type === 'compute-panic') {
          captureException(new Error(res.message));
          return defaultResults;
        }
        const previous = previousResultRef.current;
        const blockResultsKv = res.updates.map((newResult) => {
          const previousResult = previous.blockResults[newResult.blockId];

          // Stabilize newResult here -- it'll be equal but not ===
          // Don't trigger a re-render for results tables and whatnot
          const value = dequal(previousResult, newResult)
            ? previousResult
            : newResult;

          return [newResult.blockId, value];
        });

        return {
          blockResults: Object.fromEntries(blockResultsKv),
          indexLabels: res.indexLabels,
        };
      }),
      shareReplay(1)
    );

    setResults(results$);

    const previousResultSub = results$.subscribe((result) => {
      previousResultRef.current = result;
    });
    return () => previousResultSub.unsubscribe();
  }, [computeRequests, cursors, computer]);

  return {
    languagePlugin: useMemo(
      () => ({
        onChange: (editor) => () => {
          computeRequests.next(slateDocumentToComputeRequest(editor.children));
          cursors.next(getCursorPos(editor));
        },
        decorate:
          (_editor) =>
          ([node, path]: NodeEntry<TDescendant>) => {
            if (node.type !== ELEMENT_CODE_LINE) {
              return [];
            }

            const lineResult = previousResultRef.current.blockResults[node.id];

            return getSyntaxErrorRanges(path, lineResult);
          },
        renderLeaf: (_editor) => (props) => {
          return hasSyntaxError(props.leaf) ? (
            <CodeErrorHighlight {...props} variant={props.leaf.variant} />
          ) : (
            <>{props.children}</>
          );
        },
      }),
      [computeRequests, cursors]
    ),
    results,
  };
};

export function editorProgramBlocks(editor: Editor): ProgramBlocksContextValue {
  const editorBlocks: Node[] = editor.children;
  const parsedProgramBlocks = editorBlocks
    .map((block, index) => {
      if ((block as unknown as IdentifiableBlock).type === ELEMENT_FETCH) {
        return {
          id: (block as unknown as IdentifiableBlock).id,
          index,
        };
      }
      return undefined;
    })
    .filter(Boolean) as ParsedProgramBlocks;

  return {
    setBlockVarName(blockId: string, varName: string): void {
      withBlock(blockId, parsedProgramBlocks, (block) => {
        Transforms.setNodes(
          editor,
          { 'data-varname': varName } as Partial<Node>,
          { at: [block.index] }
        );
      });
    },
    setBlockProvider(blockId: string, provider: string): void {
      withBlock(blockId, parsedProgramBlocks, (block) => {
        Transforms.setNodes(
          editor,
          { 'data-provider': provider } as Partial<Node>,
          { at: [block.index] }
        );
      });
    },
    setBlockExternalId(blockId: string, externalId: string): void {
      withBlock(blockId, parsedProgramBlocks, (block) => {
        Transforms.setNodes(
          editor,
          { 'data-external-id': externalId } as Partial<Node>,
          {
            at: [block.index],
          }
        );
      });
    },
  };
}

function withBlock(
  id: string,
  blocks: ParsedProgramBlocks,
  fn: (block: ParsedProgramBlock) => void
) {
  const block = blocks.find((b) => b?.id === id);
  if (block != null) {
    fn(block);
  }
}
