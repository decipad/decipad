import type { Unit } from '@decipad/language-interfaces';
import type DeciNumber from '@decipad/number';
import { produce } from '@decipad/utils';

export const setExponent = produce((unit: Unit, newExponent: DeciNumber) => {
  unit.exp = newExponent;
});
