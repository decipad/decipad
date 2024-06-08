/* eslint-disable no-param-reassign */
import type {
  MyEditor,
  MyElement,
  MyNodeEntry,
  MyText,
} from '@decipad/editor-types';
import {
  DEPRECATED_ELEMENT_INPUT,
  DEPRECATED_ELEMENT_TABLE_INPUT,
  ELEMENT_FETCH,
  ELEMENT_IMPORT,
  ELEMENT_PLOT,
} from '@decipad/editor-types';
import {
  deleteText,
  getNodeChildren,
  isElement,
  isText,
} from '@udecode/plate-common';
import type { Path } from 'slate';
import type { NormalizerReturnValue } from '../../pluginFactories';
import { createNormalizerPluginFactory } from '../../pluginFactories';
import {
  normalizeExcessProperties,
  normalizeMissingProperties,
} from '../../utils/normalize';

const VOID_TYPE_PROPERTIES = {
  [DEPRECATED_ELEMENT_TABLE_INPUT]: ['tableData'],
  [ELEMENT_FETCH]: [
    'data-auth-url',
    'data-contenttype',
    'data-error',
    'data-external-data-source-id',
    'data-external-id',
    'data-href',
    'data-provider',
    'data-varname',
  ],
  [ELEMENT_PLOT]: [
    'title',
    'colorScheme',
    'sourceVarName',
    'markType',
    'xColumnName',
    'yColumnName', // deprecated property in chartsv2
    'labelColumnName',
    'sizeColumnName',
    'colorColumnName', // deprecated property in chartsv2
    'thetaColumnName', // deprecated property in chartsv2
    'y2ColumnName', // deprecated property in chartsv2
    'yColumnNames',
    'yColumnChartTypes',
    'orientation',
    'grid',
    'startFromZero',
    'groupByX',
    'lineVariant',
    'showDataLabel',
    'arcVariant',
    'barVariant',
  ],
  [DEPRECATED_ELEMENT_INPUT]: ['value', 'variableName'],
  [ELEMENT_IMPORT]: ['url', 'source', 'createdByUserId'],
};

const emptyString = () => '';

const MISSING_ATTRIBUTE_GENERATOR = {
  [DEPRECATED_ELEMENT_TABLE_INPUT]: {
    tableData: () => ({ variableName: 'table', columns: [] }), // legacy
  },
  [ELEMENT_FETCH]: {
    'data-auth-url': emptyString,
    'data-contenttype': emptyString,
    'data-error': emptyString,
    'data-external-data-source-id': emptyString,
    'data-external-id': emptyString,
    'data-href': emptyString,
    'data-provider': emptyString,
    'data-varname': emptyString,
  },
  [ELEMENT_PLOT]: {
    colorScheme: emptyString,
    sourceVarName: emptyString,
    markType: emptyString,
    xColumnName: emptyString,
    yColumnName: emptyString, // deprecated property in chartsv2
    labelColumnName: emptyString,
    sizeColumnName: emptyString,
    colorColumnName: emptyString, // deprecated property in chartsv2
    thetaColumnName: emptyString, // deprecated property in chartsv2
    y2ColumnName: emptyString, // deprecated property in chartsv2
    orientation: emptyString,
    barVariant: emptyString,
    lineVariant: emptyString,
    arcVariant: emptyString,
    yColumnNames: () => [],
    yColumnChartTypes: () => [],
    startFromZero: () => true,
    groupByX: () => true,
    grid: () => true,
    showDataLabel: () => false,
  },
  [DEPRECATED_ELEMENT_INPUT]: {
    value: emptyString,
    variableName: emptyString,
  },
};

const removeExcessProperties = (
  editor: MyEditor,
  entry: MyNodeEntry,
  node: MyElement
): NormalizerReturnValue =>
  normalizeExcessProperties(
    editor,
    entry,
    VOID_TYPE_PROPERTIES[node.type as keyof typeof VOID_TYPE_PROPERTIES]
  );

const removeBadChildren = (
  editor: MyEditor,
  path: Path
): NormalizerReturnValue => {
  for (const childEntry of getNodeChildren(editor, path)) {
    const [childNode, childPath] = childEntry;

    if (
      isElement(childNode) ||
      (isText(childNode) && (childNode as MyText).text !== '')
    ) {
      return () => deleteText(editor, { at: childPath });
    }
  }
  return false;
};

const addMissingProperties = (
  editor: MyEditor,
  entry: MyNodeEntry,
  node: MyElement
) =>
  normalizeMissingProperties(
    editor,
    entry,
    VOID_TYPE_PROPERTIES[node.type as keyof typeof VOID_TYPE_PROPERTIES],
    MISSING_ATTRIBUTE_GENERATOR[
      node.type as keyof typeof MISSING_ATTRIBUTE_GENERATOR
    ]
  );

const normalizeVoid =
  (editor: MyEditor) =>
  (entry: MyNodeEntry): NormalizerReturnValue => {
    const [node, path] = entry;

    if (
      isElement(node) &&
      Object.keys(VOID_TYPE_PROPERTIES).includes(node.type)
    ) {
      return (
        removeExcessProperties(editor, entry, node as MyElement) ||
        removeBadChildren(editor, path) ||
        addMissingProperties(editor, entry, node as MyElement)
      );
    }

    return false;
  };

export const createNormalizeVoidPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_VOID_PLUGIN',
  plugin: normalizeVoid,
});
