import { expect, describe, it } from 'vitest';
// eslint-disable-next-line no-restricted-imports
import { assign, c, r } from '@decipad/language-utils';
import { runTests } from '../run-tests';

runTests({
  'binops are left-associative': {
    source: 'A / B / C',
    sourceMap: false,
    ast: [c('/', c('/', r('A'), r('B')), r('C'))],
  },
  'can binop between two function calls': {
    source: 'A = ln(B) / ln(C)',
    sourceMap: false,
    ast: [assign('A', c('/', c('ln', r('B')), c('ln', r('C'))))],
  },
});
