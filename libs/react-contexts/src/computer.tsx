import type { FC, ReactNode } from 'react';
import { createContext, useContext } from 'react';
import type { Computer } from '@decipad/computer-interfaces';
import { getDefined } from '@decipad/utils';

export type ComputerContextValue = Computer | undefined;

const ComputerContext = createContext<ComputerContextValue>(undefined);

export const ComputerContextProvider: FC<{
  children?: ReactNode;
  computer?: Computer;
}> = ({ children, computer }) => {
  return (
    <ComputerContext.Provider value={computer}>
      {children}
    </ComputerContext.Provider>
  );
};

export const useComputer = (): Computer =>
  getDefined(useContext(ComputerContext), 'no computer');
