import { Observable } from 'rxjs';
import { concatMap } from 'rxjs/operators';

import { ValueLocation, ComputeRequest, ComputeResult } from './types';
import { ComputationGraph } from './ComputationGraph';

export const makeRequest = (
  program: Parser.UnparsedBlock[],
  ...locations: ValueLocation[]
): ComputeRequest => ({ program, locations });

type $Req = Observable<ComputeRequest>;
type $Res = Observable<ComputeResult[] | Error>;

export const makeComputer =
  () =>
  ($requests: $Req): $Res => {
    const graph = new ComputationGraph();

    return $requests.pipe(
      concatMap(async (request) => {
        try {
          return await graph.compute(request);
        } catch (error) {
          return error;
        }
      })
    );
  };
