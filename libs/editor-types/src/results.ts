import { ReactNode } from 'react';
import { CellValueType } from '.';
import { SerializedType } from '@decipad/language-interfaces';

export type SelectItemTypes = 'column';

export interface SelectItems {
  id: string;
  item: string;
  itemName?: string;
  group?: string;
  blockId?: string;
  type?: SelectItemTypes;
  coerceToType?: CellValueType;
  icon?: ReactNode;
  blockType?: SerializedType;
}
