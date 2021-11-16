import { createContext, FC, useContext, useMemo } from 'react';
import { Computer } from '@decipad/language';

export interface ComputerContextValue {
  computer: Computer;
}

export const makeComputerContextValue = (
  computer?: Computer
): ComputerContextValue => ({
  computer: computer ?? new Computer(),
});

const ComputerContext = createContext<ComputerContextValue>(
  makeComputerContextValue()
);

export const ComputerContextProvider: FC<{ computer?: Computer }> = ({
  children,
  computer,
}) => {
  return (
    <ComputerContext.Provider
      value={useMemo(() => makeComputerContextValue(computer), [computer])}
    >
      {children}
    </ComputerContext.Provider>
  );
};

export const useComputer = (): Computer => useContext(ComputerContext).computer;
