import { ELEMENT_POWER_TABLE } from './element-kinds';
import type { BaseElement } from './elements';
import { TableCaptionElement, TableHeaderRowElement } from './table';

export interface PowerTableElement extends BaseElement {
  type: typeof ELEMENT_POWER_TABLE;
  children: [TableCaptionElement, TableHeaderRowElement];
  color?: string;
  icon?: string;
}
