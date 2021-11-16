import { InBlockResult } from '@decipad/language';
import { ColumnResult } from './Editor/Blocks/Result/ColumnResult';
import { NumberResult } from './Editor/Blocks/Result/NumberResult';
import { DateResult } from './Editor/Blocks/Result/DateResult';
import { RangeResult } from './Editor/Blocks/Result/RangeResult';
import { TimeUnitsResult } from './Editor/Blocks/Result/TimeUnitsResult';
import { InlineColumnResult } from '../organisms/InlineColumnResult/InlineColumnResult';

type Variant = 'block' | 'inline';

export interface ResultTypeProps {
  readonly value: InBlockResult['value'];
  readonly type: InBlockResult['valueType'];
}

export interface ResultVariantProps extends ResultTypeProps {
  readonly variant: Variant;
}

type ResultTypeComponent = (props: ResultTypeProps) => ReturnType<React.FC>;

interface ResultTypeMatcher {
  block: ResultTypeComponent;
  inline: ResultTypeComponent;
  match: (props: ResultTypeProps) => boolean;
}

export const DefaultResult = ({
  value,
}: ResultTypeProps): ReturnType<React.FC> => <>{String(value ?? '')}</>;
export const FunctionResult = () => <>ƒ</>;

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
  // TODO: add tables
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

export function getResultTypeComponent(
  props: ResultVariantProps
): ResultTypeComponent | null {
  return resultTypes.find(({ match }) => match(props))?.[props.variant] ?? null;
}
