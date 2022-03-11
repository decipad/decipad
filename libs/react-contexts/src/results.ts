import { createContext, useContext } from 'react';
import { BehaviorSubject } from 'rxjs';
import { useObservable } from 'rxjs-hooks';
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
  const stream = useContext(ResultsContext);

  return useObservable(() => stream, defaultResults);
};
