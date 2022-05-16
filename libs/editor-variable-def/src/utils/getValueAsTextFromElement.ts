import { VariableDefinitionElement } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate';

export const getValueAsTextFromElement = (
  element: VariableDefinitionElement
): string => {
  switch (element.variant) {
    case 'expression': {
      return getNodeString(element.children[1]);
    }
    case 'slider': {
      return element.children[1].value.toString();
    }
  }
};
