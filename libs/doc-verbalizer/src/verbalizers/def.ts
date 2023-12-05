import { ELEMENT_VARIABLE_DEF } from '../../../editor-types/src';
import stringify from 'json-stringify-safe';
import { assertElementType } from '../utils/assertElementType';
import { VarnameToId, Verbalizer } from './types';
import { getNodeString } from '@udecode/plate-common';

export const defVerbalizer: Verbalizer = (element, verbalize) => {
  assertElementType(element, ELEMENT_VARIABLE_DEF);

  const varName = verbalize(element.children[0]);
  const expression = verbalize(element.children[1]);

  switch (element.variant) {
    case 'slider': {
      const { max, min, step } = element.children[2];
      return `Slider [id: ${
        element.id
      }] with variable named \`${varName}\`, value of ${stringify(
        expression
      )}, minimum = ${min}, maximum = ${max}, step = ${step}.`;
    }
    case 'toggle':
    case 'expression': {
      return `\`\`\`deci\n${varName} = ${expression}\n\`\`\` [id: ${element.id}]`;
    }
    case 'date': {
      return `\`\`\`deci\n${varName} = date(${expression})\n\`\`\` [id: ${element.id}]`;
    }
    case 'dropdown': {
      const dropDown = element.children[1];
      const options = dropDown.options.map(({ value }) => stringify(value));
      return `Dropdown list [id: ${
        element.id
      }] that exposes a variable named \`${varName}\`, with selected value of ${stringify(
        expression
      )}, and options of: \`[${options.join(', ')}]\`.`;
    }
  }
};

export const defVarnameToId: VarnameToId = (element) => {
  assertElementType(element, ELEMENT_VARIABLE_DEF);
  const [caption] = element.children;
  return [getNodeString(caption), element.id];
};
