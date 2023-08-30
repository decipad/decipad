import { Result } from '@decipad/language';
import DeciNumber from '@decipad/number';
import {
  OneResult,
  ResultGenerator,
} from 'libs/language/src/interpreter/interpreter-types';

export type VariablesMap = Map<string, Result.Result>;

type Value = Result.Result['value'];

type Stringable = { toString: () => string };

const decinumToString = (value: DeciNumber) => {
  const v = value as DeciNumber;
  const n = v.n !== undefined ? `${v.n}n` : undefined;
  const d = v.d !== undefined ? `${v.d}` : undefined;
  const s = v.s !== undefined ? `${v.s}n` : undefined;
  return `new DeciNumber({ infinite: ${v.infinite}, n: ${n}, d: ${d}n, s: ${s}})`;
};

export const oneResultToJsString = (result: OneResult): string => {
  if (result instanceof DeciNumber) {
    return decinumToString(result);
  }
  return '';
};

export const valueToJsString = async (
  type: Result.Result['type'],
  value: Value
): Promise<string> => {
  switch (type.kind) {
    case 'number': {
      return `${decinumToString(value as DeciNumber)}`;
    }
    case 'boolean': {
      return `${value as Stringable};`;
    }
    case 'string': {
      return `"${value as Stringable}"`;
      break;
    }
    case 'column': {
      console.log('column', value);
      let str = '[';
      for await (const cell of (value as ResultGenerator)()) {
        oneResultToJsString(cell);
        str = `${str}${oneResultToJsString(cell)}, `;
      }

      str = `${str}]`;
      console.log('COLUMN', str);
      return str;
    }
    default: {
      return '';
    }
  }
};

export const variableMapToJsString = async (
  vars: VariablesMap
): Promise<string> => {
  let lines: string[] = [];

  for (const [name, result] of vars) {
    result.type.kind;
    result.value;
    lines.push(
      `const ${name} = ${await valueToJsString(result.type, result.value)}`
    );
  }

  return lines.join('\n');
};
