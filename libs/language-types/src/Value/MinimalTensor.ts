import { Dimension } from '../Dimension';
import { ColumnLikeValue } from './ColumnLike';

export interface MinimalTensor
  extends Pick<
    ColumnLikeValue,
    'lowLevelGet' | 'dimensions' | 'indexToLabelIndex'
  > {
  setDimensions: (dimensions: Dimension[]) => void;
}
