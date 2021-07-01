import { Observable } from 'rxjs';
import { concatMap } from 'rxjs/operators';

import type {
  ComputeRequest,
  ComputeResponse,
  ComputePanic,
  IdentifiedResult,
  InBlockResult,
} from './types';
import { Computer } from './Computer';

type $Req = Observable<ComputeRequest>;
type $Res = Observable<ComputeResponse | ComputePanic>;

export type {
  ComputeRequest,
  ComputeResponse,
  ComputePanic,
  InBlockResult,
  IdentifiedResult,
};

export const makeComputer =
  () =>
  ($requests: $Req): $Res => {
    const computer = new Computer();

    return $requests.pipe(
      concatMap(async ({ program, blockIds }) => {
        return await computer.compute(program, blockIds);
      })
    );
  };
