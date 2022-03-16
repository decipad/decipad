import { ComputeRequest } from '@decipad/language';
import {
  createSyntaxErrorHighlightPlugin,
  createInputPlugin,
  createPlotPlugin,
  createTablePlugin,
  createCodeBlockPlugin,
  createCodeLinePlugin,
  createCodeVariableHighlightPlugin,
} from '@decipad/editor-plugins';
import {
  ResultsContext,
  useResults,
  useComputer,
} from '@decipad/react-contexts';
import { Editor } from '@decipad/editor-types';
import { captureException } from '@sentry/react';
import { PlatePlugin, useEditorRef, usePlate } from '@udecode/plate';
import { useSlate } from 'slate-react';
import { dequal } from 'dequal';
import { ContextType, useEffect, useMemo, useState } from 'react';
import { BehaviorSubject, Subject } from 'rxjs';
import { concatMap, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { delayErrors } from './delayErrors';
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
  const computer = useComputer();
  const defaultResults = useResults();
  const [results, setResults] = useState(defaultResults);

  const [computeRequests] = useState(() => new Subject<ComputeRequest>());
  const [cursors] = useState(() => new BehaviorSubject<string | null>(null));
  const editor = usePlate({ id: editorId }) as unknown as Editor;

  // Get some computation results based on evaluation requests
  useEffect(() => {
    const sub = computeRequests
      .pipe(
        // Debounce to give React an easier time
        debounceTime(100),
        // Make sure the new request is actually different
        distinctUntilChanged((prevReq, req) => dequal(prevReq, req)),
        // Compute me some computes!
        concatMap((req) => computer.compute(req)),
        delayErrors({
          distinctCursor$: cursors.pipe(distinctUntilChanged()),
          getCursor: () => cursors.getValue(),
        })
      )
      // Catch all errors here
      .subscribe({
        next: (res) => {
          if (res.type === 'compute-panic') {
            setResults(defaultResults);
            captureException(new Error(res.message));
          } else {
            setResults((previous) => {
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
            });
          }
        },
        error: captureException,
      });

    return () => {
      sub.unsubscribe();
    };
  }, [computeRequests, cursors, computer, defaultResults]);

  const env = useMemo(
    () => ({ editor, results, computer }),
    [editor, results, computer]
  );

  return {
    plugins: useMemo(
      () => [
        createCodeBlockPlugin(),
        createCodeLinePlugin(),
        createCursorsPlugin({ cursors }),
        createSyntaxErrorHighlightPlugin(env),
        createTablePlugin(),
        createInputPlugin(),
        createPlotPlugin(),
        createCodeVariableHighlightPlugin(),
        createUpdateComputerPlugin({ computeRequests }),
      ],
      //   {
      //   key: 'USE_LANGUAGE_PLUGIN',
      //   renderElement: getRenderElement([...interactiveElementKinds]),
      //   voidTypes: getPlatePluginTypes([...interactiveElementKinds]),
      // }
      [env, cursors, computeRequests]
    ),
    results,
  };
};
