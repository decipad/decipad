import { toEqual } from 'vitest';
import { expect, describe, it } from 'vitest';
import type { SyntaxError } from '..';
import { parse } from '../parser';
import { it, expect } from 'vitest';

it('includes the last token in "no solutions" errors', () => {
  const error = (() => {
    try {
      parse('100 &');
      return null;
    } catch (e) {
      return e as SyntaxError;
    }
  })();
  expect(error?.token?.offset).toEqual(4);
});
