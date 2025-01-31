import stringify from 'json-stringify-safe';
import type { Result, SerializedType } from '@decipad/language-interfaces';
import { simpleFormatUnit } from '@decipad/format';
import { N } from '@decipad/number';
import { coerceToDate } from '@decipad/parse';

const labelizeBoolean = (value: Result.Result<'boolean'>['value']): string =>
  value ? 'true' : 'false';

const labelizeDate = (
  value: Result.Result<'date'>['value'],
  type: Result.Result<'date'>['type']
): string => {
  const res = value != null ? coerceToDate(value, type.date) : 'date()';
  if (typeof res === 'string' && res.startsWith('date(') && res.endsWith(')')) {
    return res.slice(5, -1);
  }
  return res;
};

const labelizeNumber = (
  value: Result.Result<'number'>['value'],
  type: Result.Result<'number'>['type']
) => {
  let f = N(value).toFraction();
  if (!/^-?[0-9.]+$/.test(f)) {
    f = `(${f})`;
  }
  if (Math.abs(Number(value)) >= 1000) {
    const absValue = Math.abs(Number(value));
    if (absValue >= 1000000000) {
      f = `${(Number(value) / 1000000000).toFixed(1)}B`;
    } else if (absValue >= 1000000) {
      f = `${(Number(value) / 1000000).toFixed(1)}M`;
    } else {
      f = `${(Number(value) / 1000).toFixed(1)}k`;
    }
  }
  if (type.unit) {
    f = `${f} ${simpleFormatUnit(type.unit)}`;
  }
  return f;
};

export const labelize = (
  value: Result.OneResult,
  type: SerializedType
): string => {
  if (typeof value === 'symbol') {
    return '?';
  }
  try {
    switch (type.kind) {
      case 'boolean':
        return labelizeBoolean(value as Result.Result<'boolean'>['value']);
      case 'date':
        return labelizeDate(value as Result.Result<'date'>['value'], type);
      case 'number':
        return labelizeNumber(value as Result.Result<'number'>['value'], type);
      case 'string':
        return stringify(value);
      default:
        return `<${type.kind}>`;
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Error textifying', value, type);
    // eslint-disable-next-line no-console
    console.error(err);
    return '<error>';
  }
};
