import { inferTargetStatement } from '../infer';
import { run } from '../interpreter';
import {
  ComputeRequest,
  ComputeResult,
  ComputePanic,
  IdentifiedBlock,
  IdentifiedError,
  ParsedComputeRequest,
  ComputeError,
  ValueLocation,
} from './types';
import { updateParse } from './parse';
import { ICache, Cache } from './cache';
import { getTargetDependencies } from './dependencies';
import { iterProgram } from './utils';

const _getEvaluationPlan = (
  { program, locations }: ParsedComputeRequest,
  _cache: ICache
) => {
  const plan: ValueLocation[] = [];

  const necessaryLocs = new Set(
    getTargetDependencies(program, locations).map((l) => JSON.stringify(l))
  );
  iterProgram(program, (_stmt, loc) => {
    const locKey = JSON.stringify(loc);
    if (necessaryLocs.has(locKey) || /*!cache.has(loc) TODO */ false) {
      plan.push(loc);
    }
  });

  return plan;
};

export const computeProgram = async (
  { program, locations }: ParsedComputeRequest,
  _cache: ICache
): Promise<(ComputeResult | ComputeError)[] | ComputePanic> => {
  const results: (ComputeResult | ComputeError)[] = [];

  for (const location of locations) {
    const type = await inferTargetStatement(program, location);

    if (type.errorCause != null) {
      results.push({
        type: 'compute-error',
        location,
        message: 'Type error',
        typeErrorCause: type.errorCause,
      });
    } else {
      const value = await run(program, locations);

      results.push({
        type: 'compute-result',
        location,
        valueType: type,
        value: value[0],
      });
    }
  }

  return results;
};

export class ComputationGraph {
  private previouslyParsed: (IdentifiedBlock | IdentifiedError)[];
  private cache: ICache;

  constructor() {
    this.previouslyParsed = [];
    this.cache = new Cache();
  }

  async compute(
    req: ComputeRequest
  ): Promise<(ComputeResult | ComputeError)[] | ComputePanic> {
    try {
      const { program, locations } = req;

      const blocks = updateParse(program, this.previouslyParsed);

      // TODO partially valid syntax!
      if (!blocks.every((block) => block.type !== 'identified-error')) {
        throw new Error('TODO: Support partially valid syntax');
      }

      return await computeProgram(
        {
          program: blocks.map((b) => (b as IdentifiedBlock).block),
          locations,
        },
        this.cache
      );
    } catch (error) {
      // Reset everything
      ComputationGraph.constructor.call(this);
      return {
        type: 'compute-panic',
        message: error.message,
      };
    }
  }
}
