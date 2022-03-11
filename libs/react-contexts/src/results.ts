import { createContext, useContext, useEffect, useState } from 'react';
import { BehaviorSubject, distinctUntilChanged, map } from 'rxjs';
import { IdentifiedResult } from '@decipad/language';

export interface ResultsContextItem {
  readonly blockResults: {
    readonly [blockId: string]: Readonly<IdentifiedResult>;
  };
  readonly indexLabels: ReadonlyMap<string, ReadonlyArray<string>>;
}
type ResultsContextValue = BehaviorSubject<ResultsContextItem>;

export const defaultResults: ResultsContextItem = {
  blockResults: {},
  indexLabels: new Map(),
};

export const ResultsContext = createContext<ResultsContextValue>(
  new BehaviorSubject(defaultResults)
);

export const useResults = (): ResultsContextItem => {
  const subject = useContext(ResultsContext);
  const [resultsItem, setResultsItem] = useState(subject.getValue());

  useEffect(() => {
    const subscription = subject.subscribe(setResultsItem);
    return () => subscription.unsubscribe();
  }, [subject]);

  return resultsItem;
};

export const useResult = (blockId: string): IdentifiedResult | null => {
  const subject = useContext(ResultsContext);
  const [result, setResult] = useState(
    () => subject.getValue().blockResults[blockId] ?? null
  );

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
