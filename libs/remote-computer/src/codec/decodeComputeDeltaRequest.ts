import { produce } from 'immer';
import type { ComputeDeltaRequest } from '..';
import { anyMappingToMap } from '@decipad/utils';

export const hydrateComputeDeltaRequest = (
  delta: ComputeDeltaRequest
): ComputeDeltaRequest => {
  return produce(delta, (draft) => {
    if (draft.external) {
      if (draft.external.upsert) {
        draft.external.upsert = anyMappingToMap(
          draft.external.upsert
        ).entries();
      }
    }
  });
};
