import { EmptyText } from '.';
import {
  ELEMENT_POWER_TABLE,
  ELEMENT_POWER_TR,
  ELEMENT_POWER_TH,
} from './element-kinds';
import type { BaseElement } from './elements';
import { TableCaptionElement } from './table';
import { TableCellType } from './tables-legacy';

export interface PowerTableHeaderRowElement extends BaseElement {
  type: typeof ELEMENT_POWER_TR;
}
export interface PowerTableHeader extends BaseElement {
  type: typeof ELEMENT_POWER_TH;
  cellType: TableCellType;
  children: [EmptyText];
}

export interface PowerTableElement extends BaseElement {
  type: typeof ELEMENT_POWER_TABLE;
  children: [TableCaptionElement, PowerTableHeaderRowElement];
  varName?: string;
  color?: string;
  icon?: string;
}
