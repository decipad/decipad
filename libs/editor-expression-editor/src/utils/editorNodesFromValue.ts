import { ELEMENT_CODE_LINE, CodeLineElement } from '@decipad/editor-types';

export const editorNodesFromValue = (
  id: string,
  value: string
): CodeLineElement[] => [
  {
    id,
    type: ELEMENT_CODE_LINE,
    children: [
      {
        text: value,
      },
    ],
  },
];
