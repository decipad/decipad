import { createContext, useContext } from 'react';
import type { Computer } from '@decipad/language';

export type ComputerContextValue = Computer;

export const ComputerContext = createContext<ComputerContextValue>(
  {} as unknown as Computer
);

export const useComputer = (): Computer => useContext(ComputerContext);
