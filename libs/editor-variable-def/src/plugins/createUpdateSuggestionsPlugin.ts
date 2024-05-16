import { nanoid } from 'nanoid';
import type {
  CaptionElement,
  DropdownElement,
  ExpressionElement,
  MyEditor,
  MyNode,
  MyNodeEntry,
  SliderElement,
} from '@decipad/editor-types';
import {
  ELEMENT_CAPTION,
  ELEMENT_DROPDOWN,
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ELEMENT_VARIABLE_DEF,
} from '@decipad/editor-types';
import type { NormalizerReturnValue } from '@decipad/editor-plugins';
import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import { getNodeString, removeNodes, setNodes } from '@udecode/plate-common';
import {
  assertElementType,
  insertNodes,
  isElementOfType,
} from '@decipad/editor-utils';

const allowableVariant = new Set([
  'expression',
  'slider',
  'toggle',
  'date',
  'dropdown',
]);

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
        const expressionElement = node.children[1];
        const expressionString = getNodeString(expressionElement);
        callback({
          blockId: node.id,
          value: expressionString,
        });
        return false;
      },
  });
