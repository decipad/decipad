import {
  ELEMENT_CAPTION,
  ELEMENT_EXPRESSION,
  ELEMENT_VARIABLE_DEF,
  InputElement,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';

export const inputElementToVariableDef = (
  inputElement: InputElement
): VariableDefinitionElement => {
  return {
    id: inputElement.id,
    type: ELEMENT_VARIABLE_DEF,
    children: [
      {
        id: nanoid(),
        type: ELEMENT_CAPTION,
        children: [{ text: inputElement.variableName || '' }],
        icon: 'Frame',
        iconColor: { red: 0, green: 0, blue: 0, rgb: 'rgb(0, 0, ,0)' },
      },
      {
        id: nanoid(),
        type: ELEMENT_EXPRESSION,
        children: [{ text: inputElement.value || '' }],
      },
    ],
  };
};
