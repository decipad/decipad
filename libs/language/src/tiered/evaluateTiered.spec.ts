import { runAST } from '..';
import { build as T } from '../type';
import { n, block, tiered, tieredDef, F, r, c } from '../utils';

describe('evaluateTiered', () => {
  it('returns tier value if only one tier', async () => {
    const t = tiered(
      n('literal', 'number', F(2)),
      tieredDef(n('literal', 'number', F(2)), n('literal', 'number', F(3)))
    );
    expect(await runAST(block(t))).toMatchObject({
      type: T.number(),
      value: F(3),
    });
  });

  it('returns tier value if two accumulated exact tiers', async () => {
    const t = tiered(
      n('literal', 'number', F(5)),
      tieredDef(n('literal', 'number', F(2)), n('literal', 'number', F(3))),
      tieredDef(n('literal', 'number', F(3)), n('literal', 'number', F(4)))
    );
    expect(await runAST(block(t))).toMatchObject({
      type: T.number(),
      value: F(7),
    });
  });

  it('returns tier value if two accumulated inexact tiers', async () => {
    const t = tiered(
      n('literal', 'number', F(6)),
      tieredDef(n('literal', 'number', F(2)), n('literal', 'number', F(3))),
      tieredDef(n('literal', 'number', F(3)), n('literal', 'number', F(4)))
    );
    expect(await runAST(block(t))).toMatchObject({
      type: T.number(),
      value: F(7),
    });
  });

  it('returns tier value if two accumulated inexact tiers plus rest', async () => {
    const t = tiered(
      n('literal', 'number', F(6)),
      tieredDef(n('literal', 'number', F(2)), n('literal', 'number', F(3))),
      tieredDef(n('literal', 'number', F(3)), n('literal', 'number', F(4))),
      tieredDef(r('rest'), n('literal', 'number', F(5)))
    );
    expect(await runAST(block(t))).toMatchObject({
      type: T.number(),
      value: F(12), // 3 + 4 + 5
    });
  });

  it('allows calculation using slice or tier', async () => {
    const t = tiered(
      n('literal', 'number', F(7)),
      tieredDef(
        n('literal', 'number', F(2)),
        c('*', r('slice'), n('literal', 'number', F(3)))
      ), // 6
      tieredDef(
        n('literal', 'number', F(3)),
        c('*', r('slice'), n('literal', 'number', F(4)))
      ), // 12

      tieredDef(r('rest'), c('*', r('slice'), n('literal', 'number', F(5)))) // 10
    );
    expect(await runAST(block(t))).toMatchObject({
      type: T.number(),
      value: F(28), // 6 + 12 + 10
    });
  });

  it('evaluates to zero when arg is zero and no tier matched', async () => {
    const t = tiered(
      n('literal', 'number', F(0)),
      tieredDef(n('literal', 'number', F(50)), n('literal', 'number', F(1))) // 6
    );
    expect(await runAST(block(t))).toMatchObject({
      type: T.number(),
      value: F(0),
    });
  });

  it('evaluates max if value exceeds max', async () => {
    const t = tiered(
      n('literal', 'number', F(10)),
      tieredDef(r('rest'), n('literal', 'number', F(3))),
      tieredDef(r('max'), n('literal', 'number', F(2)))
    );
    expect(await runAST(block(t))).toMatchObject({
      type: T.number(),
      value: F(2),
    });
  });

  it('evaluates min if value lower than main', async () => {
    const t = tiered(
      n('literal', 'number', F(10)),
      tieredDef(r('rest'), n('literal', 'number', F(3))),
      tieredDef(r('min'), n('literal', 'number', F(100)))
    );
    expect(await runAST(block(t))).toMatchObject({
      type: T.number(),
      value: F(100),
    });
  });
});
