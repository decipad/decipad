import type { ComputeDeltaRequest } from '@decipad/computer-interfaces';
// eslint-disable-next-line no-restricted-imports
import {
  encodeResult,
  recursiveEncoders as encoders,
} from '@decipad/remote-computer-codec';
import { anyMappingToMap } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import type { SerializedComputeDeltaRequest } from '../types/serializedTypes';
import { encodeProgramBlock } from './encodeProgramBlock';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const encodeComputeDeltaRequest = async (
  req: ComputeDeltaRequest
): Promise<SerializedComputeDeltaRequest> => {
  if (req.external) {
    if (req.external.upsert) {
      (req as SerializedComputeDeltaRequest).external!.upsert = new Map(
        await Promise.all(
          Array.from(anyMappingToMap(req.external.upsert).entries()).map(
            async ([key, value]) => {
              const buffer = new SuperArrayBuffer();
              const offset = await encodeResult(buffer, 0, value, encoders);
              return [key, buffer.seal(offset).constituents()] as const;
            }
          )
        )
      );
    }
  }
  if (req.program) {
    if (req.program.upsert) {
      req.program.upsert = req.program.upsert.map(encodeProgramBlock);
    }
  }

  if (req.extra) {
    if (req.extra.upsert) {
      req.extra.upsert = new Map(
        Array.from(req.extra.upsert.entries()).map(([key, value]) => [
          key,
          value.map(encodeProgramBlock),
        ])
      );
    }
  }

  return req as SerializedComputeDeltaRequest;
};
