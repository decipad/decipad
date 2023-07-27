import { CssVariables } from './CssVariables';
import { theme } from './themes/dark';
import { CssVariableKey } from './var';

export const darkTheme: Record<
  CssVariableKey<keyof CssVariables>,
  CssVariables[keyof CssVariables]
> = Object.keys(theme).reduce<Partial<CssVariables>>((c, k) => {
  return {
    ...c,
  };
}, {} as CssVariables) as Record<
  CssVariableKey<keyof CssVariables>,
  CssVariables[keyof CssVariables]
>;
