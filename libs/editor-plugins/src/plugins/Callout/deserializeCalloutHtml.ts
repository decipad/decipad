import { CalloutElement, ELEMENT_CALLOUT } from '@decipad/editor-types';
import { DeserializeHtml } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { cleanString } from '../../utils/cleanString';

// todo: this doesnt work
const callout = (
  text: string,
  color?: string,
  icon?: string
): CalloutElement => {
  return {
    id: nanoid(),
    type: ELEMENT_CALLOUT,
    children: [{ text }],
    color,
    icon,
  };
};

export const deserializeCalloutHtml: DeserializeHtml = {
  rules: [
    {
      validNodeName: 'DIV',
      validAttribute: {
        'data-type': 'callout',
      },
    },
  ],
  getNode: (el): CalloutElement | undefined => {
    return callout(
      cleanString(el.innerText),
      el.getAttribute('data-color') || undefined,
      el.getAttribute('data-icon') || undefined
    );
  },
};
