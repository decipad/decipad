// eslint-disable-next-line no-restricted-imports
import type {
  Result,
  SerializedType,
  SerializedTypes,
} from '@decipad/language-types';
import { Value } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Unknown } from '@decipad/language-types';
import type { RecursiveDecoder } from './valueDecoder';
import { decodeString } from './decodeString';

const undefinedResult: Result.Result = {
  type: { kind: 'nothing' },
  value: Unknown,
};

export const decodeTree: RecursiveDecoder = async (
  rootType,
  buffer,
  _offset,
  recursiveDecoders
) => {
  let offset = _offset;
  const recursiveTreeDecode = async (
    currentRootType: SerializedType,
    type: SerializedTypes.Tree
  ): Value.Tree => {
    if (type.kind !== 'tree') {
      throw new TypeError('Tree: Expected tree type');
    }

    const columnCount = buffer.getUint32(offset);
    offset += 4;

    const columnNames: string[] = [];
    for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
      let columnName: string;
      [columnName, offset] = decodeString(buffer, offset);
      columnNames.push(columnName);
    }

    // root: OneResult
    let root: Result.OneResult;
    [root, offset] = await recursiveDecoders[currentRootType.kind](
      currentRootType,
      buffer,
      offset,
      recursiveDecoders
    );

    let rootAggregationTypeAsString: string;
    [rootAggregationTypeAsString, offset] = decodeString(buffer, offset);
    const rootAggregationType = JSON.parse(
      rootAggregationTypeAsString
    ) as SerializedType;
    let rootAggregationValue: Result.OneResult;
    [rootAggregationValue, offset] = await recursiveDecoders[
      rootAggregationType.kind
    ](rootAggregationType, buffer, offset, recursiveDecoders);

    const rootAggregation: Result.Result = {
      type: rootAggregationType,
      value: rootAggregationValue,
    };

    const originalCardinality = buffer.getUint32(offset);
    offset += 4;

    const columnAggregationCount = buffer.getUint32(offset);
    offset += 4;
    const columnAggregationNames: string[] = [];
    const columnAggregationResults: Result.OneResult[] = [];
    for (
      let columnIndex = 0;
      columnIndex < columnAggregationCount;
      columnIndex += 1
    ) {
      let columnName: string;
      [columnName, offset] = decodeString(buffer, offset);
      columnAggregationNames.push(columnName);

      let aggregationTypeAsString: string;
      [aggregationTypeAsString, offset] = decodeString(buffer, offset);
      const aggregationType = JSON.parse(
        aggregationTypeAsString
      ) as SerializedType;

      let columnAggregation: Result.OneResult;
      // eslint-disable-next-line no-await-in-loop
      [columnAggregation, offset] = await recursiveDecoders[
        aggregationType.kind
      ](aggregationType, buffer, offset, recursiveDecoders);

      columnAggregationResults.push(columnAggregation);
    }

    const columnAggregations = columnAggregationNames.map((name, index) => ({
      name,
      result: columnAggregationResults[index],
    }));

    const childCount = buffer.getUint32(offset);
    offset += 4;
    const childRootType = type.columnTypes[0];

    const children: Value.Tree[] = [];
    for (let childIndex = 0; childIndex < childCount; childIndex += 1) {
      const childTreeType: SerializedType = {
        kind: 'tree',
        columnNames: type.columnNames.slice(1),
        columnTypes: type.columnTypes.slice(1),
      };
      // eslint-disable-next-line no-await-in-loop
      const child = await recursiveTreeDecode(childRootType, childTreeType);
      children.push(child);
    }

    return Value.Tree.from(
      root,
      rootAggregation,
      children,
      columnAggregations,
      originalCardinality
    );
  };

  if (rootType.kind !== 'tree') {
    throw new TypeError('Tree: Expected tree type');
  }

  const tree = await recursiveTreeDecode(undefinedResult.type, rootType);
  return [tree, offset];
};
