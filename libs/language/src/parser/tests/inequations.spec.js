// eslint-disable-next-line no-restricted-imports
import { prettyPrintAST } from '@decipad/language-types';
import { parseBlockOrThrow } from '../../run';

describe('inequations', () => {
  it('should parse simple inequation', () => {
    expect(prettyPrintAST(parseBlockOrThrow('force x > 1')))
      .toMatchInlineSnapshot(`
      "(block
        (force (> (ref x) 1)))"
    `);
  });
  it('should parse more complex inequation', () => {
    expect(prettyPrintAST(parseBlockOrThrow('force x + 10 <= 100')))
      .toMatchInlineSnapshot(`
      "(block
        (force (<= (+ (ref x) 10) 100)))"
    `);
  });

  it('should parse set of inequations', () => {
    expect(prettyPrintAST(parseBlockOrThrow('force x < 20 || x > 100')))
      .toMatchInlineSnapshot(`
      "(block
        (force (|| (< (ref x) 20) (> (ref x) 100))))"
    `);
  });
});
