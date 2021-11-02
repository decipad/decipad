import { getDefined } from '@decipad/utils';

import { Type } from '../type';
import { linearizeType, deLinearizeType } from './common';

export const sortTypeDimensions = (onTop: string | null, type: Type): Type => {
  const linearTypes = linearizeType(type);

  const zeroDimensionalTip = getDefined(linearTypes.pop());

  const typesOnTop = linearTypes.filter((t) => t.indexedBy === onTop);
  const remainder = linearTypes.filter((t) => t.indexedBy !== onTop);

  return deLinearizeType([...typesOnTop, ...remainder, zeroDimensionalTip]);
};
