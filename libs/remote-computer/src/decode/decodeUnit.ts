import { decodeNumber } from '@decipad/remote-computer-codec';
import { SuperArrayBuffer } from '@decipad/super-buffer';
import type { Unit } from '@decipad/language-interfaces';
import type { SerializedUnit } from '../types/serializedTypes';

export const decodeUnit = (unit: SerializedUnit): Unit => {
  return {
    ...unit,
    exp: decodeNumber(new SuperArrayBuffer(unit.exp), 0)[0],
    multiplier: decodeNumber(new SuperArrayBuffer(unit.multiplier), 0)[0],
    aliasFor: unit.aliasFor?.map(decodeUnit),
  };
};
