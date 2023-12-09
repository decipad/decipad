import { Dimension } from '../Dimension';
import { ColumnLikeValue } from './ColumnLike';

export type MinimalTensor = Pick<
  ColumnLikeValue,
  'lowLevelGet' | 'dimensions' | 'indexToLabelIndex'
> & {
  setDimensions: (dimensions: Dimension[]) => void;
};
