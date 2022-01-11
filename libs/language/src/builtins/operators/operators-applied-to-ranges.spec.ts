import { build as t } from '../../type';
import { mathOperators as operators } from './math-operators';
import { U } from '../../utils';

describe('operators applied to ranges', () => {
  it('multiplies a range by a number - functor', () => {
    const op = operators['*'];
    expect(
      op.functor!([t.range(t.number(U('bananas'))), t.number()])
    ).toMatchObject(t.range(t.number(U('bananas'))));
  });
});
