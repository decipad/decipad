import type { AvailableSwatchColor } from '@decipad/ui';
import { createContext, useContext } from 'react';

interface VariableEditorContextValue {
  color?: AvailableSwatchColor;
  scenarioExpression: string | undefined;
  setScenarioExpression: (expression: string) => void;
}

export const VariableEditorContext = createContext<VariableEditorContextValue>(
  {}
);
export const useVariableEditorContext = (): VariableEditorContextValue =>
  useContext(VariableEditorContext);

export const VariableEditorContextProvider = VariableEditorContext.Provider;
