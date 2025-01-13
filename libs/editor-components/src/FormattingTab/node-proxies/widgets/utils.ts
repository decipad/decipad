import { setNodeProperty, setNodeText } from '../utils';
import { MyEditor, VariableDefinitionElement } from '@decipad/editor-types';
import { convertVariableDefInto } from '@decipad/editor-utils';
import { ColorOption } from '../../proxy-fields';

export const mapVariableProperties = (node: VariableDefinitionElement) => {
  const [caption, expression] = node.children;
  return {
    name: caption.children[0].text,
    variant: node.variant,
    color: (caption.color ?? 'auto') as ColorOption,
    value: expression.children[0].text,
  };
};

export const variableActions = {
  setName: (node: VariableDefinitionElement, editor: MyEditor, name: string) =>
    setNodeText(editor, node.children[0], name),
  setVariant: (
    node: VariableDefinitionElement,
    editor: MyEditor,
    variant: VariableDefinitionElement['variant']
  ) => convertVariableDefInto(editor, node)(variant),
  setColor: (
    node: VariableDefinitionElement,
    editor: MyEditor,
    color: ColorOption
  ) =>
    setNodeProperty(
      editor,
      node.children[0],
      'color',
      color === 'auto' ? undefined : color
    ),
  setValue: (
    node: VariableDefinitionElement,
    editor: MyEditor,
    value: string
  ) => setNodeText(editor, node.children[1], value),
};
