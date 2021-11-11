import { createContext, useContext } from 'react';
import { Computer } from '@decipad/language';

export interface ComputerContextValue {
  computer: Computer;
}

export const makeComputerContextValue = (): ComputerContextValue => ({
  computer: new Computer(),
});

const ComputerContext = createContext<ComputerContextValue>(
  makeComputerContextValue()
);

export const ComputerContextProvider = ComputerContext.Provider;

export const useComputer = () => useContext(ComputerContext).computer;
