import { ELEMENT_SLIDER, MyEditor, MyNodeEntry } from '@decipad/editor-types';
import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import { isElement } from '@udecode/plate';
import { createSetNodes, createUnwrapNodes } from '@decipad/editor-ops';

const normalize = (editor: MyEditor) => {
  const setNodes = createSetNodes('createNormalizeSliderPlugin');
  const unwrapNodes = createUnwrapNodes('createNormalizeSliderPlugin');

  return (entry: MyNodeEntry): boolean => {
    const [node, path] = entry;
    if (isElement(node) && node.type !== ELEMENT_SLIDER) {
      return false;
    }
    if (!isElement(node)) {
      unwrapNodes(editor, { at: path });
      return true;
    }

    if (typeof node.max !== 'string' || isNaN(Number(node.max))) {
      setNodes(editor, { max: '10' }, { at: path });
      return true;
    }

    if (typeof node.min !== 'string' || isNaN(Number(node.min))) {
      setNodes(editor, { min: '0' }, { at: path });
      return true;
    }

    if (typeof node.step !== 'string' || isNaN(Number(node.step))) {
      setNodes(editor, { step: '1' }, { at: path });
      return true;
    }

    if (typeof node.value !== 'string' || isNaN(Number(node.value))) {
      setNodes(editor, { value: '5' }, { at: path });
      return true;
    }

    return false;
  };
};

export const createNormalizeSliderPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_SLIDER_PLUGIN',
  elementType: ELEMENT_SLIDER,
  acceptableElementProperties: ['max', 'min', 'step', 'value'],
  plugin: normalize,
});
