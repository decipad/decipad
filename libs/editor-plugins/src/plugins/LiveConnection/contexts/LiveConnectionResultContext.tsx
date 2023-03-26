import { ImportResult } from '@decipad/import';
import {
  FC,
  PropsWithChildren,
  createContext,
  useContext,
  useMemo,
} from 'react';
import { BehaviorSubject } from 'rxjs';

type LiveConnectionResult$ = BehaviorSubject<ImportResult> | undefined;

export const LiveConnectionResultContext = createContext<
  LiveConnectionResult$ | undefined
>(undefined);

export const useLiveConnectionResult = (): LiveConnectionResult$ => {
  const context = useContext(LiveConnectionResultContext);
  if (context == null) {
    throw new Error('LiveConnectionResultContext: No provider with a context');
  }
  return context;
};

export const LiveConnectionResultContextProvider: FC<PropsWithChildren> = ({
  children,
}) => {
  const resultContextValue = useMemo(
    () => new BehaviorSubject<ImportResult>({}),
    []
  );

  return (
    <LiveConnectionResultContext.Provider value={resultContextValue}>
      {children}
    </LiveConnectionResultContext.Provider>
  );
};
