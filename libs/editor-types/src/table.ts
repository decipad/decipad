import {
  ELEMENT_TABLE_INPUT,
  ELEMENT_TABLE_TR,
  ELEMENT_TABLE_TH,
  ELEMENT_TABLE_TD,
} from './element-kinds';
import type { BaseElement, Text } from './elements';
import type { TableData } from './tables-legacy';

export interface TableCellElement extends BaseElement {
  type: typeof ELEMENT_TABLE_TD;
  children: [Text];
}

export interface TableRowElement extends BaseElement {
  type: typeof ELEMENT_TABLE_TR;
  children: TableCellElement[];
}

export interface TableHeaderElement extends BaseElement {
  type: typeof ELEMENT_TABLE_TH;
  children: [Text];
}

export interface TableHeaderRowElement extends BaseElement {
  type: typeof ELEMENT_TABLE_TR;
  children: TableHeaderElement[];
}

export interface TableElement extends BaseElement {
  type: typeof ELEMENT_TABLE_INPUT;
  tableData?: TableData; // legacy table data
  children: [TableHeaderRowElement, ...TableRowElement[]];
}
