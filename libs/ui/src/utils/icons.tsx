import { ReactNode } from 'react';
import {
  Bolt,
  Calendar,
  CheckboxSelected,
  Number,
  TableSmall,
  LineChart,
  Text,
  Warning,
  Table,
} from '../icons';
import { Loading } from '../shared';

export type Kind =
  | 'string'
  | 'number'
  | 'boolean'
  | 'function'
  | 'column'
  | 'materialized-column'
  | 'table'
  | 'metric'
  | 'materialized-table'
  | 'row'
  | 'tree'
  | 'trend'
  | 'date'
  | 'range'
  | 'pending'
  | 'nothing'
  | 'anything'
  | 'type-error';

export const getIconForType = (type?: Kind): ReactNode => {
  const IconComponent = getIconComponentForType(type);
  return <IconComponent />;
};

export const getIconComponentForType = (type?: Kind) => {
  switch (type) {
    case 'number':
      return Number;
    case 'boolean':
      return CheckboxSelected;
    case 'string':
      return Text;
    case 'date':
      return Calendar;
    case 'materialized-column':
    case 'materialized-table':
    case 'table':
      return TableSmall;
    case 'column':
      return Table;
    case 'metric':
      return LineChart;
    case 'type-error':
      return Warning;
    case 'pending':
      return Loading;
    default:
      return Bolt;
  }
};
