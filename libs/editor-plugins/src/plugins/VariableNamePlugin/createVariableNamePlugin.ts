import {
  ELEMENT_CODE_LINE_V2,
  MyEditor,
  MyNodeEntry,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { RemoteComputer } from '@decipad/remote-computer';
import { getNodeString, getNodes, insertText } from '@udecode/plate-common';
import {
  NormalizerReturnValue,
  createNormalizerPlugin,
} from 'libs/editor-plugins/src/pluginFactories';
import _ from 'lodash';

const normalizeVarnames = (
  computer: RemoteComputer,
  editor: MyEditor,
  [node, path]: MyNodeEntry
): NormalizerReturnValue => {
  debugger;
  const text = getNodeString(node.children[0]);
  let results = Array.from(getNodes(editor));

  results = results.filter(
    (n) =>
      n[0].type === ELEMENT_CODE_LINE_V2 &&
      // n[0].id !== node.id &&
      !_.isEqual(n[1], path) &&
      getNodeString(n[0].children[0]) === text
  );

  if (results.length < 1) return false;

  return () =>
    insertText(editor, computer.getAvailableIdentifier(text), {
      at: [...path, 0],
    });
};

const normalizeStructuredVarName =
  (computer: RemoteComputer) =>
  (editor: MyEditor) =>
  (entry: MyNodeEntry): NormalizerReturnValue => {
    assertElementType(entry[0], ELEMENT_CODE_LINE_V2);
    return normalizeVarnames(computer, editor, entry);
  };

export const createVariableNamePlugin = (computer: RemoteComputer) =>
  createNormalizerPlugin({
    name: 'NORMALIZE_STRUCTURED_VARNAME_PLUGIN',
    elementType: ELEMENT_CODE_LINE_V2,
    plugin: normalizeStructuredVarName(computer),
  });

// const findNodes (editor: MyEditor, options: {}) => {}
