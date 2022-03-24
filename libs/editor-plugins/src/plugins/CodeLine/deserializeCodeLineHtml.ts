import { ELEMENT_CODE_LINE, CodeLineElement } from '@decipad/editor-types';
import { DeserializeHtml } from '@udecode/plate';
import { nanoid } from 'nanoid';

const cleanString = (str = '') => {
  return JSON.parse(JSON.stringify(str));
};

export const deserializeCodeLineHtml: DeserializeHtml = {
  rules: [
    {
      validNodeName: 'CODE',
    },
  ],
  getNode: (el): CodeLineElement => {
    return {
      id: nanoid(),
      type: ELEMENT_CODE_LINE,
      children: [{ text: cleanString(el.innerText) }],
    };
  },
};
