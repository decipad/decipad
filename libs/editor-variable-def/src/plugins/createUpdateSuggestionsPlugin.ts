import { ELEMENT_VARIABLE_DEF } from '@decipad/editor-types';
import { createNormalizerPluginFactory } from '@decipad/editor-plugin-factories';
import { getNodeString } from '@udecode/plate-common';
import { assertElementType } from '@decipad/editor-utils';

type CallbackParams = {
  blockId: string;
  value: string;
};

export const createUpdateSuggestionPlugin = (
  callback: (cbParams: CallbackParams) => void
) =>
  createNormalizerPluginFactory({
    name: 'UPDATE_SUGGESTION_PLUGIN',
    elementType: ELEMENT_VARIABLE_DEF,
    plugin:
      (_editor) =>
      ([node, _path]) => {
        assertElementType(node, ELEMENT_VARIABLE_DEF);
        if (node.variant === 'dropdown') {
          // TODO handle dropdown
          return false;
        }
        console.log('node', node);
        console.log(callback);
        const expressionElement = node.children[1];
        const expressionString = getNodeString(expressionElement);
        callback({
          blockId: node.id,
          value: expressionString,
        });
        return false;
      },
  });
