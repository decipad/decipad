import {
  NormalizerReturnValue,
  createNormalizerPlugin,
} from '@decipad/editor-plugins';
import {
  MyEditor,
  MyNodeEntry,
  ELEMENT_DATA_VIEW_TH,
  DataViewHeader,
  TableCellType,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';

import { NodeEntry } from 'slate';
import { hasAggregationId } from '@decipad/language-aggregations';
import { setNodes } from '@udecode/plate-common';

const translateAggregationId = (
  oldAggregationId: string,
  cellType: TableCellType['kind']
): string | undefined => {
  const proposal = `${cellType}:${oldAggregationId}`;
  if (hasAggregationId(proposal)) {
    return proposal;
  }
  return undefined;
};

const normalizeDataViewHeaderAggregation = (
  editor: MyEditor,
  entry: NodeEntry<DataViewHeader>
): NormalizerReturnValue => {
  const [node, path] = entry;

  const { aggregation, cellType } = node;

  if (!aggregation) {
    return false;
  }

  if (hasAggregationId(aggregation) || cellType == null) {
    return false;
  }

  // we need to migrate the aggregation id to the new format
  const newAggregation = translateAggregationId(aggregation, cellType.kind);
  if (newAggregation) {
    setNodes(editor, { aggregation: newAggregation }, { at: path });
  }

  return false;
};

const normalizeDataViewPlugin =
  (editor: MyEditor) =>
  (entry: MyNodeEntry): NormalizerReturnValue => {
    const [node] = entry;
    assertElementType(node, ELEMENT_DATA_VIEW_TH);
    return normalizeDataViewHeaderAggregation(
      editor,
      entry as NodeEntry<DataViewHeader>
    );
  };

export const createNormalizeDataViewHeaderAggregationPlugin = () =>
  createNormalizerPlugin({
    name: 'PLUGIN_NORMALIZE_DATA_VIEW_HEADER_AGGREGATION',
    elementType: ELEMENT_DATA_VIEW_TH,
    plugin: normalizeDataViewPlugin,
  });
