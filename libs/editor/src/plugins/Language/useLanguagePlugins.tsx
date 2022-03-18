import { Editor } from '@decipad/editor-types';
import { ComputeRequest, getDelayedBlockId } from '@decipad/language';
import {
  createSyntaxErrorHighlightPlugin,
  createInputPlugin,
  createInteractiveTablePlugin,
} from '@decipad/editor-plugins';
import {
  ResultsContext,
  useResults,
  useComputer,
  ResultsContextItem,
} from '@decipad/react-contexts';
import { captureException } from '@sentry/react';
import { createPlugins, PlatePlugin, usePlateEditorRef } from '@udecode/plate';
import { dequal } from 'dequal';
import { ContextType, useEffect, useMemo, useState, useRef } from 'react';
import { EMPTY, Subject } from 'rxjs';
import {
  concatMap,
  debounceTime,
  distinctUntilChanged,
  map,
  shareReplay,
} from 'rxjs/operators';
import { createCursorsPlugin } from './cursorsPlugin';
import { createUpdateComputerPlugin } from './updateComputerPlugin';

interface UseLanguagePluginRet {
  plugins: PlatePlugin[];
  results: ContextType<typeof ResultsContext>;
}

interface useLanguagePluginProps {
  editorId: string;
}

export const useLanguagePlugin = ({
  editorId,
}: useLanguagePluginProps): UseLanguagePluginRet => {
  const editor = usePlateEditorRef(editorId) as Editor;
  const computer = useComputer();
  const defaultResults = useResults();
  const [results, setResults] =
    useState<ContextType<typeof ResultsContext>>(EMPTY);

  const [computeRequests] = useState(() => new Subject<ComputeRequest>());
  const cursorBlockIdRef = useRef<string | null>(null);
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
      map((res): ResultsContextItem => {
        if (res.type === 'compute-panic') {
          captureException(new Error(res.message));
          return defaultResults;
        }
        const blockResults = Object.fromEntries(
          res.updates.map((result) => [result.blockId, result])
        );

        return {
          blockResults,
          indexLabels: res.indexLabels,
          delayedResultBlockId: getDelayedBlockId(
            res,
            cursorBlockIdRef.current
          ),
        };
      }),
      shareReplay(1)
    );

    setResults(results$);

    const previousResultSub = results$.subscribe((result) => {
      previousResultRef.current = result;
    });
    return () => previousResultSub.unsubscribe();
  }, [computeRequests, computer, defaultResults]);

  const env = useMemo(
    () => ({ editor, results: defaultResults, computer }),
    [editor, defaultResults, computer]
  );

  return {
    plugins: useMemo(
      () =>
        createPlugins([
          // custom element extension plugins:
          createInputPlugin(),
          createInteractiveTablePlugin(),

          // other plugins:
          createCursorsPlugin({ cursorBlockIdRef }),
          createSyntaxErrorHighlightPlugin(env),
          createUpdateComputerPlugin({ computeRequests }),
        ]),
      [env, cursorBlockIdRef, computeRequests]
    ),
    results,
  };
};
