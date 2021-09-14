import { AST } from '..';
import { n } from '../utils';

import { evaluate, evaluateTargets } from './evaluate';
import { Realm } from './Realm';
import * as Interpreter from './interpreter-types';
import { getContextFromProgram } from '../infer';

export { Realm, Interpreter, evaluate };

export const run = async (
  program: AST.Block[],
  desiredTargets: Array<string | number | [number, number]>,
  realm?: Realm
): Promise<Interpreter.Result> => {
  realm = realm ?? new Realm(await getContextFromProgram(program));

  return (await evaluateTargets(program, desiredTargets, realm)).map((v) =>
    v.getData()
  );
};

export const runOne = async (statement: AST.Statement, realm?: Realm) => {
  const [result] = await run([n('block', statement)], [0], realm);

  return result;
};
