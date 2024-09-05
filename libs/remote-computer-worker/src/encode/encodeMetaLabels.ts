/* eslint-disable no-restricted-imports */
import { Result } from '@decipad/language-interfaces';
import { encodeString } from '@decipad/remote-computer-codec';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const encodeMetaLabels = (
  labels: Awaited<Result.ResultMetadataColumn['labels']>
): ArrayBuffer[] => {
  const view = new SuperArrayBuffer();
  let offset = 0;
  const labelCount = labels?.length ?? 0;
  view.setUint32(offset, labelCount);
  offset += 4;

  for (const labelGroup of labels ?? []) {
    const labelLength = labelGroup?.length ?? 0;
    view.setUint32(offset, labelLength);
    offset += 4;

    for (const label of labelGroup ?? []) {
      offset = encodeString(view, offset, label);
    }
  }

  return view.seal(offset).constituents();
};
