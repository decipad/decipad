// eslint-disable-next-line no-restricted-imports
import { constraints } from '@decipad/language-types';
import { hasType } from './utils';

export const isLvar = (v: unknown): v is constraints.LogicVar =>
  hasType(v, 'logic_var');
export const lvar = (name?: string): constraints.LogicVar => ({
  type: 'logic_var',
  name,
});
