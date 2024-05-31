import type { ComputeDeltaRequest } from '@decipad/computer-interfaces';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import {
  encodeResult,
  recursiveEncoders as encoders,
} from '@decipad/remote-computer-codec';
import type { SerializedComputeDeltaRequest } from '../types';
import { anyMappingToMap } from '@decipad/utils';

export const encodeComputeDeltaRequest = async (
  req: ComputeDeltaRequest
): Promise<SerializedComputeDeltaRequest> => {
  if (req.external) {
    if (req.external.upsert) {
      const newUpserts = new Map(
        await Promise.all(
          Array.from(anyMappingToMap(req.external.upsert).entries()).map(
            async ([key, value]) => {
              const buffer = new Value.GrowableDataView(new ArrayBuffer(1024));
              const offset = await encodeResult(buffer, 0, value, encoders);
              return [key, buffer.seal(offset)] as const;
            }
          )
        )
      );
      (req as SerializedComputeDeltaRequest).external!.upsert = newUpserts;
    }
  }
  return req as SerializedComputeDeltaRequest;
};
