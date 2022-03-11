import { createContext, useContext, useEffect, useState } from 'react';
import { distinctUntilChanged, EMPTY, map, Observable } from 'rxjs';
import { IdentifiedResult } from '@decipad/language';

export interface ResultsContextItem {
  readonly blockResults: {
    readonly [blockId: string]: Readonly<IdentifiedResult>;
  };
  readonly indexLabels: ReadonlyMap<string, ReadonlyArray<string>>;
}
type ResultsContextValue = Observable<ResultsContextItem>;

export const defaultResults: ResultsContextItem = {
  blockResults: {},
  indexLabels: new Map(),
};

export const ResultsContext = createContext<ResultsContextValue>(EMPTY);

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
        map((item) => item.blockResults[blockId] ?? null),
        distinctUntilChanged()
      )
      .subscribe(setResult);

    return () => subscription.unsubscribe();
  }, [subject, blockId]);

  return result;
};
