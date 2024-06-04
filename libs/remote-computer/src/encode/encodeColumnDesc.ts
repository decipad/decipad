import type { ColumnDesc } from '@decipad/computer-interfaces';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { encodeType } from '@decipad/remote-computer-codec';
import type { RemoteValueStore } from '@decipad/remote-computer-worker/client';

export const encodeColumnDesc = (
  columnDesc: ColumnDesc,
  store: RemoteValueStore,
  subscriptionId: string
) => {
  const blockTypeBuffer = new Value.GrowableDataView(new ArrayBuffer(1024));
  const blockTypeBufferLength = encodeType(
    blockTypeBuffer,
    0,
    columnDesc.blockType
  );
  const encodeResult = createResultEncoder(store);
  return {
    ...columnDesc,
    blockType: blockTypeBuffer.seal(blockTypeBufferLength),
    result: encodeResult(columnDesc.result),
  };
};
