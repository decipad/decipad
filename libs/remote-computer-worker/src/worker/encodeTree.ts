// eslint-disable-next-line no-restricted-imports
import type { Result, SerializedType } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import {
  Unknown,
  Value,
  buildType,
  deserializeType,
  serializeType,
} from '@decipad/language-types';
import { encodeString } from './encodeString';
import type { RecursiveEncoder } from './valueEncoder';
import { encodeType } from './encodeType';

const undefinedResult: Result.Result = {
  type: { kind: 'nothing' },
  value: Unknown,
};

export const encodeTree: RecursiveEncoder = async (
  rootType,
  buffer,
  rootValue,
  _offset,
  recursiveEncoders
) => {
  let offset = _offset;
  const recursiveTreeEncode = async (
    currentRootType: SerializedType,
    type: SerializedType,
    value: Result.OneResult
  ) => {
    if (type.kind !== 'tree') {
      throw new TypeError('Tree: Expected tree type');
    }
    if (!Value.isTreeValue(value)) {
      throw new TypeError('Tree: Expected tree value');
    }

    buffer.setUint32(offset, type.columnNames.length);
    offset += 4;

    for (const columnName of type.columnNames) {
      offset = encodeString(buffer, offset, columnName);
    }

    offset = await recursiveEncoders[currentRootType.kind](
      currentRootType,
      buffer,
      value.root,
      offset,
      recursiveEncoders
    );

    const { rootAggregation = undefinedResult } = value;
    offset = encodeType(buffer, offset, rootAggregation.type);

    offset = await recursiveEncoders[rootAggregation.type.kind](
      rootAggregation.type,
      buffer,
      rootAggregation.value ?? Unknown,
      offset,
      recursiveEncoders
    );

    buffer.setUint32(offset, value.originalCardinality);
    offset += 4;

    buffer.setUint32(offset, value.columns.length);
    offset += 4;
    for (const column of value.columns) {
      offset = encodeString(buffer, offset, column.name);
      const aggregation = column.aggregation ?? undefinedResult;

      offset = encodeType(buffer, offset, aggregation.type);

      // eslint-disable-next-line no-await-in-loop
      offset = await recursiveEncoders[aggregation.type.kind](
        aggregation.type,
        buffer,
        aggregation.value ?? Unknown,
        offset,
        recursiveEncoders
      );
    }

    buffer.setUint32(offset, value.children.length);
    offset += 4;
    const childRootType = type.columnTypes[0];
    for (const child of value.children) {
      const childTreeType = serializeType(
        buildType.tree({
          columnNames: type.columnNames.slice(1),
          columnTypes: type.columnTypes.slice(1).map(deserializeType),
        })
      );
      // eslint-disable-next-line no-await-in-loop
      await recursiveTreeEncode(childRootType, childTreeType, child);
    }
  };

  await recursiveTreeEncode(undefinedResult.type, rootType, rootValue);
  return offset;
};
