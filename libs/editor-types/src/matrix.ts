import type {
  BaseElement,
  ELEMENT_MATRIX,
  ELEMENT_MATRIX_DEFS,
  ELEMENT_MATRIX_HEADERS,
  ELEMENT_MATRIX_HEADER,
  ELEMENT_MATRIX_ROW,
  PlainText,
  ELEMENT_MATRIX_CELL,
} from '.';

export interface MatrixHeaderElement extends BaseElement {
  type: typeof ELEMENT_MATRIX_HEADER;
  children: Array<PlainText>;
}

export interface MatrixHeadersElement extends BaseElement {
  type: typeof ELEMENT_MATRIX_HEADERS;
  children: Array<MatrixHeaderElement>;
}

export interface MatrixDefsElement extends BaseElement {
  type: typeof ELEMENT_MATRIX_DEFS;
  children: [MatrixHeadersElement];
}

export interface MatrixCellElement extends BaseElement {
  type: typeof ELEMENT_MATRIX_CELL;
}

export interface MatrixRowElement extends BaseElement {
  type: typeof ELEMENT_MATRIX_ROW;
  children: Array<MatrixCellElement>;
}

export interface MatrixElement extends BaseElement {
  type: typeof ELEMENT_MATRIX;
  children: [MatrixDefsElement, ...MatrixRowElement[]];
}
