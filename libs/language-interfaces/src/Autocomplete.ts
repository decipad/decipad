import type { SerializedType } from './SerializedTypes';

export type FormulaGroup =
  | 'Algebra'
  | 'Columns'
  | 'Conditions'
  | 'Correctness'
  | 'Dates'
  | 'Finance'
  | 'Logical'
  | 'Numbers'
  | 'Ranges'
  | 'Tables or Columns'
  | 'Tables'
  | 'Trigonometric'
  | 'Units';

export interface AutocompleteName {
  autocompleteGroup: 'function' | 'variable' | 'column';
  syntax?: string;
  example?: string;
  formulaGroup?: FormulaGroup;
  kind: SerializedType['kind'];
  name: string;
  inTable?: string;
  explanation?: string;
  blockId?: string;
  columnId?: string;
  isLocal?: boolean;
}

export interface AutocompleteNameWithSerializedType extends AutocompleteName {
  serializedType: SerializedType;
}
