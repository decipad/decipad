import { createContext, useContext, useEffect, useState } from 'react';
import { distinctUntilChanged, EMPTY, map, Observable } from 'rxjs';
import { IdentifiedResult, delayErrors } from '@decipad/language';
import { dequal } from 'dequal';

export interface ResultsContextItem {
  readonly blockResults: {
    readonly [blockId: string]: Readonly<IdentifiedResult>;
  };
  readonly indexLabels: ReadonlyMap<string, ReadonlyArray<string>>;
  readonly delayedResultBlockId: string | null;
}

export const defaultResults: ResultsContextItem = {
  blockResults: {},
  indexLabels: new Map(),
  delayedResultBlockId: null,
};

export const ResultsContext =
  createContext<Observable<ResultsContextItem>>(EMPTY);

export const useResults = (): ResultsContextItem => {
  const subject = useContext(ResultsContext);
  const [resultsItem, setResultsItem] = useState(defaultResults);

  useEffect(() => {
    const subscription = subject.subscribe(setResultsItem);
    return () => subscription.unsubscribe();
  }, [subject]);

  return resultsItem;
};

export const useResult = (blockId: string): IdentifiedResult | null => {
  const subject = useContext(ResultsContext);
  const [result, setResult] = useState<IdentifiedResult | null>(null);

  useEffect(() => {
    const subscription = subject
      .pipe(
        map(({ blockResults, delayedResultBlockId }) => ({
          result: blockResults[blockId] ?? null,
          needsDelay: delayedResultBlockId === blockId,
        })),
        distinctUntilChanged((a, b) => dequal(a, b)),
        delayErrors({
          shouldDelay$: subject.pipe(
            map(({ delayedResultBlockId }) => delayedResultBlockId === blockId)
          ),
        })
      )
      .subscribe((possiblyDelayed) => {
        setResult(possiblyDelayed.result);
      });

    return () => {
      subscription.unsubscribe();
    };
  }, [subject, blockId]);

  return result;
};
