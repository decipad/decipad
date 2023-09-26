import { getNodeString } from '@udecode/plate';
import { AnyElement, ELEMENT_VARIABLE_DEF } from '@decipad/editor-types';
import stringify from 'json-stringify-safe';
import { assertElementType } from '../utils/assertElementType';

export const defVerbalizer = (element: AnyElement): string => {
  assertElementType(element, ELEMENT_VARIABLE_DEF);

  const varName = getNodeString(element.children[0]);
  const expression = getNodeString(element.children[1]);

  switch (element.variant) {
    case 'slider': {
      const { max, min, step } = element.children[2];
      return `Slider that exposes a variable named \`${varName}\`, has the value of ${stringify(
        expression
      )}, has a minimum allowed value of ${min}, a maximum allowed value of ${max} and a step of ${step}.`;
    }
    case 'toggle':
    case 'expression': {
      return `\`\`\`deci\n${varName} = ${expression}\n\`\`\``;
    }
    case 'date': {
      return `\`\`\`deci\n${varName} = date(${expression})\n\`\`\``;
    }
    case 'dropdown': {
      const dropDown = element.children[1];
      const options = dropDown.options.map(({ value }) => stringify(value));
      return `Dropdown list that exposes a variable named \`${varName}\`, currently has the value of ${stringify(
        expression
      )}, where the user can select from any of the elements: \`[${options.join(
        ', '
      )}]\`.`;
    }
  }
};
