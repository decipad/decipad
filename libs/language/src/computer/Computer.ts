import { inferStatement } from '../infer';
import { evaluate as evaluateStatement } from '../interpreter';
import {
  ComputePanic,
  ValueLocation,
  ComputeResponse,
  IdentifiedResult,
  InBlockResult,
} from './types';
import { updateParse, ParseRet } from './parse';
import { IComputationRealm, ComputationRealm } from './ComputationRealm';
import { getEvaluationPlan } from './dependencies';
import { getDefinedSymbol, getStatement } from './utils';

const evictCache = (
  program: AST.Block[],
  location: ValueLocation,
  realm: IComputationRealm
) => {
  const definition = getDefinedSymbol(getStatement(program, location));
  if (definition != null) {
    realm.delete(definition);
  }
};

const computeStatement = async (
  program: AST.Block[],
  location: ValueLocation,
  realm: IComputationRealm
): Promise<InBlockResult> => {
  const [blockId, statementIndex] = location;
  const statement = getStatement(program, location);
  const type = await inferStatement(realm.inferContext, statement);

  if (type.errorCause != null && !type.functionness) {
    return {
      blockId,
      statementIndex,
      value: null,
      valueType: type,
    };
  }

  const value = await evaluateStatement(realm.interpreterRealm, statement);

  return {
    blockId,
    statementIndex,
    value: value.getData(),
    valueType: type,
  };
};

/*
 - Figure out dependencies from the desired results
 - Infer this program, evaluating only what's a target OR not in CACHE
 - Evaluate this program, only what's (a target OR not in CACHE) AND not a type error
 */
export const computeProgram = async (
  program: AST.Block[],
  subscriptions: string[],
  realm: IComputationRealm
): Promise<IdentifiedResult[]> => {
  const evalPlan = getEvaluationPlan(program, subscriptions, realm);

  const results: IdentifiedResult[] = [];
  const addResult = (result: InBlockResult) => {
    const { blockId } = result;
    const identifiedResult = results.find((r) => r.blockId === result.blockId);

    if (identifiedResult == null) {
      results.push({
        blockId,
        isSyntaxError: false,
        results: [],
      });
      addResult(result);
    } else {
      identifiedResult.results.push(result);
    }
  };

  for (const [_, location] of evalPlan) {
    evictCache(program, location, realm);
  }

  for (const [wasRequested, location] of evalPlan) {
    const result = await computeStatement(program, location, realm);

    if (wasRequested) {
      addResult(result);
    }
  }

  return results;
};

export class Computer {
  private previouslyParsed: ParseRet[];
  private computationRealm: ComputationRealm;

  constructor() {
    this.previouslyParsed = [];
    this.computationRealm = new ComputationRealm();
  }

  async compute(
    program: Parser.UnparsedBlock[],
    subscriptions: string[] = program.map((b) => b.id)
  ): Promise<ComputeResponse | ComputePanic> {
    try {
      const blocks = updateParse(program, this.previouslyParsed);
      const goodBlocks = blocks.flatMap((b) => {
        if (b.type === 'identified-block') return [b.block];
        else return [];
      });

      const updates: IdentifiedResult[] = [];

      for (const block of blocks) {
        if (block.type === 'identified-error') {
          updates.push({
            blockId: block.id,
            isSyntaxError: true,
            results: [],
          });
        }
      }

      updates.push(
        ...(await computeProgram(
          goodBlocks,
          subscriptions,
          this.computationRealm
        ))
      );

      return { type: 'compute-response', updates };
    } catch (error) {
      console.error(error);

      // Reset everything
      Computer.constructor.call(this);
      return {
        type: 'compute-panic',
        message: error.message,
      };
    }
  }
}
