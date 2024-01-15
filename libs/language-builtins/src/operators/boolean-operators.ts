// eslint-disable-next-line no-restricted-imports
import { and, or } from '@decipad/language-logic';
import { BuiltinSpec } from '../interfaces';

export const booleanOperators: Record<string, BuiltinSpec> = {
  '!': {
    argCount: 1,
    fn: ([a]) => !a,
    functionSignature: 'boolean -> boolean',
    operatorKind: 'prefix',
    toMathML: (args) => `<mo>!</mo><mo>(</mo>${args[0]}<mo>)</mo>`,
  },
  not: {
    aliasFor: '!',
  },
  '&&': {
    argCount: 2,
    fn: ([a, b]) => a && b,
    functionSignature: 'boolean, boolean -> boolean',
    operatorKind: 'infix',
    toMathML: (args) => `${args[0]}<mspace /><mo>&&</mo><mspace />${args[1]}`,
    unifyGoals: and,
  },
  and: {
    aliasFor: '&&',
  },
  '||': {
    argCount: 2,
    fn: ([a, b]) => a || b,
    functionSignature: 'boolean, boolean -> boolean',
    operatorKind: 'infix',
    toMathML: (args) => `${args[0]}<mspace /><mo>||</mo><mspace />${args[1]}`,
    unifyGoals: or,
  },
  or: {
    aliasFor: '||',
    hidden: true,
  },
};
