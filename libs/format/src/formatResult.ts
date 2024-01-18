import util from 'util';
import DeciNumber, { N } from '@decipad/number';
import { getDefined, identity, zip } from '@decipad/utils';
import {
  Result,
  SerializedType,
  SerializedTypes,
  Time,
  Type,
  Unit,
  serializeType,
} from '@decipad/remote-computer';
import { formatType } from './formatType';
import { once } from 'ramda';

export type FormatResult = (
  locale: string,
  result: Result.OneResult | undefined | null,
  type: Type | SerializedType,
  color?: (s: string) => string,
  recurse?: FormatResult
) => string;

const NUMBER_TYPE = once((): SerializedTypes.Number => ({ kind: 'number' }));

export const formatResult: FormatResult = (
  locale,
  result,
  _type,
  color = identity,
  recurse = formatResult
): string => {
  const type = serializeType(_type);

  if (type.kind === 'range') {
    const [start, end] = result as Result.OneResult[];
    return `range(${recurse(locale, start, type.rangeOf, color)} to ${recurse(
      locale,
      end,
      type.rangeOf,
      color
    )})`;
  }

  if (type.kind === 'date') {
    return color(Time.stringifyDate(result as bigint, type.date));
  }

  if (type.kind === 'number') {
    if (type.numberFormat === 'percentage') {
      return `${color((result as DeciNumber).mul(N(100)).toString())}%`;
    }
    const numStr = Unit.convertToMultiplierUnit(
      result as DeciNumber,
      type.unit
    ).toString(4);
    if (type.unit == null) return color(numStr);
    return [color(numStr), formatType(locale, serializeType(type))].join(' ');
  }

  if (type.kind === 'string' || type.kind === 'boolean') {
    return color(util.inspect(result));
  }

  if (
    (type.kind === 'column' || type.kind === 'materialized-column') &&
    Array.isArray(result)
  ) {
    return `[ ${result
      .map((item) => recurse(locale, item, getDefined(type.cellType), color))
      .join(', ')} ]`;
  }

  if (
    (type.kind === 'table' || type.kind === 'materialized-table') &&
    Array.isArray(result)
  ) {
    const cols = zip(result, zip(type.columnTypes, type.columnNames))
      .map(
        ([col, [t, name]]) =>
          `  ${name} = ${recurse(
            locale,
            col,
            {
              kind: 'column',
              cellType: t,
              indexedBy: null,
            },
            color
          )}`
      )
      .join(',\n');
    return `{\n${cols}\n}`;
  }

  if (type.kind === 'row' && Array.isArray(result)) {
    const cols = zip(result, zip(type.rowCellTypes, type.rowCellNames))
      .map(
        ([col, [t, name]]) => `  ${name} = ${recurse(locale, col, t, color)}`
      )
      .join(',\n');
    return `{\n${cols}\n}`;
  }

  if (type.kind === 'solution') {
    const solutions = (result as Result.ResultSolutions).value;
    if (solutions.length === 0) return color('no solution');
    return color(
      solutions
        .map((solution) =>
          Array.isArray(solution)
            ? `[${formatResult(
                locale,
                solution[0],
                NUMBER_TYPE()
              )} → ${formatResult(locale, solution[1], NUMBER_TYPE())}]`
            : formatResult(locale, solution, NUMBER_TYPE())
        )
        .join(' or ')
    );
  }

  if (type.kind === 'logic') {
    return 'goal';
  }

  return [color(util.inspect(result)), formatType(locale, type)].join(' ');
};
