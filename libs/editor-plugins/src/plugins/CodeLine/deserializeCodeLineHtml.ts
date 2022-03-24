import { ELEMENT_CODE_LINE, CodeLineElement } from '@decipad/editor-types';
import { DeserializeHtml } from '@udecode/plate';
import { nanoid } from 'nanoid';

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
      children: [{ text: el.innerText }],
    };
  },
};
