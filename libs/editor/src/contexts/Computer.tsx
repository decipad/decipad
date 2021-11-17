import { createContext, FC, useContext, useState } from 'react';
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
  const [value] = useState(() => makeComputerContextValue(computer));
  return (
    <ComputerContext.Provider value={value}>
      {children}
    </ComputerContext.Provider>
  );
};

export const useComputer = (): Computer => useContext(ComputerContext).computer;
