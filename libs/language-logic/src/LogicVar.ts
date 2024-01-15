// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import { hasType } from './utils';

export const isLvar = (v: unknown): v is logic.LogicVar =>
  hasType(v, 'logic_var');

export const lvar = (name?: string | object): logic.LogicVar => ({
  type: 'logic_var',
  name,
});
