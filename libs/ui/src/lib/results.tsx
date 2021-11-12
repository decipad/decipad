import { InBlockResult } from '@decipad/language';
import { ColumnResult } from './Editor/Blocks/Result/ColumnResult';
import { NumberResult } from './Editor/Blocks/Result/NumberResult';
import { DateResult } from './Editor/Blocks/Result/DateResult';
import { RangeResult } from './Editor/Blocks/Result/RangeResult';
import { TimeUnitsResult } from './Editor/Blocks/Result/TimeUnitsResult';
import { TableResult } from './Editor/Blocks/Result/TableResult';
import { InlineColumnResult } from '../molecules';

export interface ResultTypeProps {
  readonly value: InBlockResult['value'];
  readonly type: InBlockResult['valueType'];
}

type ResultTypeComponent = (props: ResultTypeProps) => ReturnType<React.FC>;

interface ResultTypeMatcher {
  block: ResultTypeComponent;
  inline: ResultTypeComponent;
  match: (props: ResultTypeProps) => boolean;
}

const DefaultResult = ({ value }: ResultTypeProps): ReturnType<React.FC> => (
  <>{String(value)}</>
);
const FunctionResult = () => <>ƒ</>;

const resultTypes: ResultTypeMatcher[] = [
  {
    block: NumberResult,
    inline: NumberResult,
    match: ({ type }) => type.type === 'number',
  },
  {
    block: DateResult,
    inline: DateResult,
    match: ({ type }) => !!type.date,
  },
  {
    inline: () => {
      console.error('Table inline result is not implemented yet.');
      return null;
    },
    block: TableResult,
    match: ({ type }) => type.columnTypes != null,
  },
  {
    block: ColumnResult,
    inline: InlineColumnResult,
    match: ({ type, value }) => type.columnSize != null && Array.isArray(value),
  },
  {
    inline: FunctionResult,
    block: FunctionResult,
    match: ({ type }) => type.functionness,
  },
  {
    block: TimeUnitsResult,
    inline: TimeUnitsResult,
    match: ({ type }) => !!type.timeUnits,
  },
  {
    block: RangeResult,
    inline: RangeResult,
    match: ({ type }) => !!type.rangeOf,
  },
  {
    block: DefaultResult,
    inline: DefaultResult,
    match: () => true,
  },
];

export function getInlineResultComponent(
  props: ResultTypeProps
): ResultTypeComponent | null {
  return resultTypes.find(({ match }) => match(props))?.inline ?? null;
}

export function getBlockResultComponent(
  props: ResultTypeProps
): ResultTypeComponent | null {
  return resultTypes.find(({ match }) => match(props))?.block ?? null;
}
