/* eslint-disable no-restricted-imports */
import { Result } from '@decipad/language-interfaces';
import { decodeString } from '@decipad/remote-computer-codec';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const decodeMetaLabels = (
  encoded: SuperArrayBuffer
): NonNullable<Awaited<Result.ResultMetadataColumn['labels']>> => {
  let offset = 0;
  const labelGroupCount = encoded.getUint32(offset);
  offset += 4;

  const labelGroups = [];

  for (let i = 0; i < labelGroupCount; i++) {
    const subLabelGroups = [];
    const subGroupLabelCount = encoded.getUint32(offset);
    offset += 4;

    for (let j = 0; j < subGroupLabelCount; j++) {
      const [label, newOffset] = decodeString(encoded, offset);
      subLabelGroups.push(label);
      offset = newOffset;
    }
    labelGroups.push(subLabelGroups);
  }

  return labelGroups;
};
