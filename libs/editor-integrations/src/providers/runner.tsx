import { FC, ReactNode, createContext, useContext, useState } from 'react';
import { CSVRunner } from '../runners';

const RunnerContext = createContext<CSVRunner>(new CSVRunner('empty'));

export const RunnerContextProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [runner] = useState<CSVRunner>(() => {
    const run = new CSVRunner();

    // TODO: could suspend on this.
    run.initWorker();

    return run;
  });

  return (
    <RunnerContext.Provider value={runner}>{children}</RunnerContext.Provider>
  );
};

export const useRunner = () => useContext(RunnerContext);
