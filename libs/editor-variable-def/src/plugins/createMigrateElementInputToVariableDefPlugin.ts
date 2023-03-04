import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import {
  DEPRECATED_ELEMENT_INPUT,
  DeprecatedInputElement,
  MyEditor,
  MyNodeEntry,
} from '@decipad/editor-types';
import { insertNodes } from '@decipad/editor-utils';
import { createDeleteText } from '@decipad/editor-ops';
import { inputElementToVariableDef } from '../utils/inputElementToVariableDef';

const normalize = (editor: MyEditor) => {
  const deleteText = createDeleteText(
    'createMigrateElementInputToVariableDefPlugin'
  );

  return ([node, path]: MyNodeEntry): boolean => {
    const replacement = inputElementToVariableDef(
      node as DeprecatedInputElement
    );
    deleteText(editor, { at: path });
    insertNodes(editor, replacement, { at: path });
    return true;
  };
};

export const createMigrateElementInputToVariableDefPlugin =
  createNormalizerPluginFactory({
    name: 'MIGRATE_ELEMENT_INPUT_TO_VARIABLE_DEF_PLUGIN',
    elementType: DEPRECATED_ELEMENT_INPUT,
    acceptableElementProperties: ['variableName', 'value'],
    plugin: normalize,
  });
