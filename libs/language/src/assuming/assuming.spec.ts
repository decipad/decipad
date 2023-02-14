import { AST, parseBlockOrThrow, prettyPrintAST, Realm, runCode } from '..';
import { Context, inferProgram } from '../infer';
import { inferAssuming, makeAltProgram, evaluateAssuming } from './assuming';
import { typeSnapshotSerializer } from '../testUtils';

expect.addSnapshotSerializer(typeSnapshotSerializer);

const program = parseBlockOrThrow(`
  a = 1
  b = a + 1
  b assuming a = 2
`);

const bAssumingA = program.args[2] as AST.Directive;
const assumingArgs = bAssumingA.args.slice(2);

let ctx: Context;
let realm: Realm;

beforeEach(async () => {
  ctx = await inferProgram([program]);
  ctx.copyOfProgram = [program];
  realm = new Realm(ctx);
});

it('inference is pass-through', async () => {
  expect((await inferAssuming(ctx, bAssumingA)).type).toMatchInlineSnapshot(
    `"number"`
  );
});

it('can create an alt program', () => {
  expect(
    makeAltProgram([program], assumingArgs as AST.Directive[]).map((stmt) =>
      prettyPrintAST(stmt)
    )
  ).toMatchInlineSnapshot(`
    Array [
      "(block
      (assign
        (def a)
        2)
      (assign
        (def b)
        (+ (ref a) 1))
      (directive assuming b (directive assumption a 2)))",
    ]
  `);
});

it('can evaluate the alt program', async () => {
  expect(
    (await evaluateAssuming(realm, bAssumingA)).getData()
  ).toMatchInlineSnapshot(`DeciNumber(3)`);
});

it('all together', async () => {
  expect(
    await runCode(`
      TaxRate = 10%
      Income = 10kusd - TaxRate

      Income assuming TaxRate = [10%, 15%, 20%]
    `)
  ).toMatchInlineSnapshot(`
    Object {
      "type": column<usd>,
      "value": Array [
        DeciNumber(9000),
        DeciNumber(8500),
        DeciNumber(8000),
      ],
    }
  `);

  expect(
    await runCode(`
      TaxRate = 10%
      Income = 10kusd - TaxRate

      Income assuming TaxRate = 15%
    `)
  ).toMatchInlineSnapshot(`
    Object {
      "type": usd,
      "value": DeciNumber(8500),
    }
  `);
});
