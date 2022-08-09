import { AST, RuntimeError } from "@decipad/language";
import { ComputationRealm } from "../computer/ComputationRealm";
import { deeperProgram, programContainingError, simplifyInBlockResults } from "../testUtils";
import { computeProgram, resultFromError } from "./computeProgram";

const testCompute = async (program: AST.Block[]) =>
  simplifyInBlockResults(await computeProgram(program, new ComputationRealm()));

  it('infers+evaluates a deep program', async () => {
    expect(await testCompute(deeperProgram)).toMatchInlineSnapshot(`
      Array [
        "block-0/0 -> 1",
        "block-0/1 -> 123",
        "block-1/0 -> 2",
        "block-1/1 -> 2",
        "block-1/2 -> 3",
        "block-2/0 -> 2",
        "block-2/1 -> 2",
      ]
    `);
  });

  it('returns type errors', async () => {
    expect(await testCompute(programContainingError)).toMatchInlineSnapshot(`
      Array [
        "block-0/0 -> 1",
        "block-1/0 -> Type Error",
        "block-2/0 -> 2",
        "block-3/0 -> Type Error",
      ]
    `);
  });

it('creates a result from an error', () => {
  expect(resultFromError(new RuntimeError('Message!'), ['blockid', 3]).type)
    .toMatchInlineSnapshot(`
    Object {
      "errorCause": Object {
        "errType": "free-form",
        "message": "Message!",
      },
      "kind": "type-error",
    }
  `);

  expect(resultFromError(new Error('panic: Message!'), ['blockid', 3]).type)
    .toMatchInlineSnapshot(`
    Object {
      "errorCause": Object {
        "errType": "free-form",
        "message": "Internal Error: Message!. Please contact support",
      },
      "kind": "type-error",
    }
  `);
});
