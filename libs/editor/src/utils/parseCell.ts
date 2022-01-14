import Fraction from '@decipad/fraction';
import { AST, getMultiplier, parseOneBlock } from '@decipad/language';
import { TableCellType } from '@decipad/ui';
import { getDefined } from '@decipad/utils';
import { parse } from 'date-fns';
import { astNode } from './astNode';

export function parseCell(
  cellType: TableCellType,
  text: string
): AST.Expression | null {
  switch (cellType.kind) {
    case 'number': {
      const n = Number(text);
      if (Number.isNaN(n)) {
        return null;
      }

      const literal = astNode(
        'literal',
        'number' as const,
        new Fraction(n || 0)
      );
      const unit = unitToAST(cellType.unit);

      if (unit == null) {
        return literal;
      }

      return astNode(
        'function-call',
        astNode('funcref', '*'),
        astNode('argument-list', literal, unit)
      );
    }
    case 'string': {
      return astNode('literal', 'string' as const, text);
    }
    default: {
      const asDate: Date | null = parseDate(cellType, text);

      if (!asDate) return null;

      return dateToAST(cellType, asDate);
    }
  }
}

function unitToAST(
  unit: Extract<TableCellType, { kind: 'number' }>['unit']
): AST.Expression | null {
  if (unit == null) {
    return null;
  }

  // NOTE: Until we can have negative exponents (see
  // https://linear.app/decipad/issue/ENG-251/negative-exponents-throw-a-syntax-error) we need to
  // invert unit expressions (i.e. turn `miles*hour^-1` into `miles/hour`).
  const stringifiedUnit = unit?.args
    .map(
      (arg) =>
        `${getMultiplier(arg)[0]}${arg.unit}${
          arg.exp !== 1n ? `^${arg.exp < 0n ? arg.exp * -1n : arg.exp}` : ''
        }`
    )
    .reduce(
      (rest, current, index) =>
        index === 0
          ? current
          : `${rest}${unit.args[index].exp > 0n ? '*' : '/'}${current}`,
      ''
    );

  try {
    // NOTE: seems more error prone to generate an AST from the Units object than to stringify the
    // units back to the language and parse the AST.
    const ast = parseOneBlock(stringifiedUnit);
    return ast.args.length > 0 ? (ast.args[0] as AST.Expression) : null;
  } catch {
    return null;
  }
}

export const getNullReplacementValue = (
  cellType: TableCellType
): AST.Expression => {
  if (cellType.kind === 'date') {
    return dateToAST(cellType, new Date('2020-01-01'));
  }
  if (cellType.kind === 'number') {
    return getDefined(parseCell(cellType, '0'));
  }
  throw new Error(`unexpected cell type ${cellType}`);
};

function dateToAST(cellType: TableCellType, asDate: Date) {
  const parts: AST.Date['args'] = [];

  (() => {
    parts.push('year', BigInt(asDate.getUTCFullYear()));
    if (cellType.kind === 'date' && cellType.date === 'year') return;

    parts.push('month', BigInt(asDate.getUTCMonth() + 1));
    if (cellType.kind === 'date' && cellType.date === 'month') return;

    parts.push('day', BigInt(asDate.getUTCDate()));
    if (cellType.kind === 'date' && cellType.date === 'day') return;

    parts.push('hour', BigInt(asDate.getUTCHours()));
    parts.push('minute', BigInt(asDate.getUTCMinutes()));
  })();

  return astNode('date', ...parts);
}

const dateFormats = (text: string, formatStrings: string[]) => {
  const normalized = text
    .trim()
    .replace('T', ' ')
    .replace(/\//g, '-')
    .toLowerCase();

  for (const fmt of formatStrings) {
    const d = parse(normalized, fmt, new Date(2020, 0, 1));

    if (!Number.isNaN(d.valueOf()))
      return new Date(d.getTime() - d.getTimezoneOffset() * 60 * 1000);
  }
  return null;
};

// Format strings reference:
// https://date-fns.org/v2.25.0/docs/format
const yearFormats = ['yy', 'yyyy'];
const monthFormats = ['yyyy-MM', 'MM-yyyy'];
const dayFormats = ['dd-MM-yyyy', 'yyyy-MM-dd'];
const timeFormats = [
  'H:m',
  'HH:mm',
  'HHmm',
  'HH:mm:ss',
  'h:m aaa',
  'hh:mm aaa',
  'hhmm aaa',
  'hh:mm:ss aaa',
];
const dateTimeFormats = [
  ...dayFormats.flatMap((date) =>
    timeFormats.flatMap((time) => [`${date} ${time}`, `${time} ${date}`])
  ),
];

export function parseDate(cellType: TableCellType, text: string): Date | null {
  if (cellType.kind !== 'date') {
    throw new Error(`unknown cell type kind ${cellType.kind}`);
  }
  switch (cellType.date) {
    case 'year': {
      return dateFormats(text, yearFormats);
    }
    case 'month': {
      return dateFormats(text, monthFormats);
    }
    case 'day': {
      return dateFormats(text, dayFormats);
    }
    case 'time': {
      return dateFormats(text, dateTimeFormats);
    }
  }
}
