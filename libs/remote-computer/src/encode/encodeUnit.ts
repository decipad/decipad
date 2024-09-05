import { encodeNumber } from '@decipad/remote-computer-codec';
import type { SerializedUnit } from '../types/serializedTypes';
import type { Unit } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
// eslint-disable-next-line no-restricted-imports
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const encodeUnit = (unit: Unit): SerializedUnit => {
  const exp = new SuperArrayBuffer();
  const numberLength = encodeNumber(exp, 0, unit.exp);

  const multiplier = new SuperArrayBuffer();
  const multiplierLength = encodeNumber(multiplier, 0, unit.multiplier);

  return {
    ...unit,
    exp: exp.seal(numberLength).constituents(),
    multiplier: multiplier.seal(multiplierLength).constituents(),
    aliasFor: unit.aliasFor?.map(encodeUnit),
  };
};
