import {
  type SerializedType,
  type SerializedTypes,
  type Time,
} from '@decipad/remote-computer';
import { type Unit } from '@decipad/language-interfaces';
import type {
  CellValueType,
  SeriesType,
  TableCellType,
  UserIconKey,
} from '@decipad/editor-types';
import { ElementType, FunctionComponent, createContext } from 'react';
import {
  All,
  Calendar,
  CheckboxSelected,
  Dollar,
  Formula,
  Number,
  Text,
  Warning,
} from '../icons';
import { AvailableSwatchColor } from './swatches';

const isCurrencyUnit = (unit: Unit[] | null | undefined): boolean =>
  unit?.length === 1 && unit[0].baseSuperQuantity === 'currency';

export function getTypeIcon(
  type: CellValueType
): FunctionComponent | ElementType {
  switch (type.kind) {
    case 'date':
      return Calendar;
    case 'boolean':
      return CheckboxSelected;
    case 'number':
      return type.unit == null
        ? Number
        : isCurrencyUnit(type.unit)
        ? Dollar
        : All;
    case 'table-formula':
      return Formula;
    case 'series':
      return type.seriesType === 'date' ? Calendar : Number;
    case 'dropdown':
      return type.type === 'number' ? Number : Text;
    case 'type-error':
      return Warning;
    default:
      return Text;
  }
}

export function getDateType(
  specificity: Time.Specificity
): SerializedTypes.Date {
  return { kind: 'date', date: specificity };
}

export function getSeriesType(type: SeriesType): TableCellType {
  return { kind: 'series', seriesType: type };
}

export function getNumberType(unit?: Unit[]): SerializedTypes.Number {
  return { kind: 'number', unit: unit ?? null };
}

export function getBooleanType(): SerializedTypes.Boolean {
  return { kind: 'boolean' };
}

export function getFormulaType(): Extract<
  TableCellType,
  { kind: 'table-formula' }
> {
  return {
    kind: 'table-formula',
  };
}

export function getStringType(): SerializedTypes.String {
  return { kind: 'string' };
}

export function toTableHeaderType(
  type: SerializedType
): TableCellType | undefined {
  switch (type.kind) {
    case 'number':
    case 'string':
    case 'date':
    case 'boolean':
      return type;
    default:
      return undefined;
  }
}

interface TableStyleContextValue {
  readonly icon: UserIconKey;
  readonly color?: AvailableSwatchColor;
  readonly isCollapsed?: boolean;
  readonly hideFormulas?: boolean;
  readonly hideCellFormulas?: boolean;

  readonly setIcon: (newIcon: UserIconKey) => void;
  readonly setColor: (newColor: AvailableSwatchColor) => void;
  readonly setCollapsed?: (collapsed: boolean) => void;
  readonly setHideFormulas?: (isHidden: boolean) => void;
  readonly setHideCellFormulas?: (isHidden: boolean) => void;
}
export const TableStyleContext = createContext<TableStyleContextValue>({
  icon: 'TableSmall',
  color: undefined,
  isCollapsed: false,
  hideFormulas: false,
  hideCellFormulas: false,
  setIcon: () => {
    throw new Error('No way to change the icon provided');
  },
  setColor: () => {
    throw new Error('No way to change the color provided');
  },
  setCollapsed: () => {
    throw new Error('No way to set collapsed');
  },
  setHideFormulas: () => {
    throw new Error('No way to set hide formulas');
  },
  setHideCellFormulas: () => {
    throw new Error('No way to set hide cell formulas');
  },
});

