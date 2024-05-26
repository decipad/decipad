import type { FC, ReactNode } from 'react';
import { createContext, useContext } from 'react';
import { createRemoteComputerClient } from '@decipad/remote-computer';
import { Computer } from '@decipad/computer-interfaces';

export type ComputerContextValue = Computer;

const ComputerContext = createContext<ComputerContextValue>(
  createRemoteComputerClient()
);

export const ComputerContextProvider: FC<{
  children?: ReactNode;
  computer?: Computer;
}> = ({ children, computer }) => {
  return (
    <ComputerContext.Provider value={computer ?? createRemoteComputerClient()}>
      {children}
    </ComputerContext.Provider>
  );
};

export const useComputer = (): Computer => useContext(ComputerContext);
