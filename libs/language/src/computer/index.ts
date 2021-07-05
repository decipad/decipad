import { Observable, of } from 'rxjs';
import {
  combineLatestWith,
  concatMap,
  delay,
  distinctUntilChanged,
  map,
  switchMap,
} from 'rxjs/operators';
import { dequal } from 'dequal';

import type {
  ComputeRequest,
  ComputeResponse,
  ComputePanic,
  IdentifiedResult,
  InBlockResult,
  ValueLocation,
} from './types';
import { Computer } from './Computer';

type $ReqsWithCursor = Observable<[ComputeRequest, ValueLocation | null]>;
type ResTuple = [ComputeResponse | ComputePanic, ValueLocation | null];
type $Res = Observable<ResTuple>;

export type {
  ComputeRequest,
  ComputeResponse,
  ComputePanic,
  InBlockResult,
  IdentifiedResult,
};

// Figure out if the compute response is an error (IE it needs to be shown to the user instantly)
const isError = (
  response: ComputeResponse | ComputePanic,
  currentBlockId?: string | null
) => {
  if (response.type === 'compute-panic') return true;

  const updateUnderCursor = response.updates.find(
    (upd) => upd.blockId === currentBlockId
  );

  if (updateUnderCursor == null) return false;

  return (
    updateUnderCursor.isSyntaxError ||
    updateUnderCursor.results.some(
      ({ valueType }) => valueType.errorCause != null
    )
  );
};

export const makeComputer =
  () =>
  (withCursor$: $ReqsWithCursor): $Res => {
    const computer = new Computer();

    const cursors$ = withCursor$.pipe(
      map(([_, cursor]) => cursor),
      distinctUntilChanged(dequal)
    );
    const blockIds$ = cursors$.pipe(
      map((cursor) => cursor?.[0] ?? ''),
      distinctUntilChanged(dequal)
    );

    const computeResults$ = withCursor$.pipe(
      map(([req]) => req),
      distinctUntilChanged(dequal),
      concatMap(async (req) => await computer.compute(req)),
      // Bring in the block IDs, which don't trigger more computes
      // but help us figure out the important errors
      combineLatestWith(blockIds$),
      // Debounce showing errors by 2 seconds. Moving the cursor out of
      // the block will cancel this debounce (through another item in
      // blockId$)
      switchMap(([computeRes, blockId]) => {
        if (isError(computeRes, blockId)) {
          return of(computeRes).pipe(delay(2000));
        } else {
          return of(computeRes);
        }
      }),
      // Bring in the cursors
      combineLatestWith(cursors$),
      // Figure out where the cursor is now in terms of statement, not line.
      map(
        ([computeRes, cursor]): ResTuple => [
          computeRes,
          computer.cursorPosToValueLocation(cursor),
        ]
      )
    );

    return computeResults$;
  };
