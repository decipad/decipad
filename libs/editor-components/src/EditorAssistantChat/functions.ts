import {
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_STRUCTURED_VARNAME,
  MyEditor,
} from '@decipad/editor-types';
import { ELEMENT_PARAGRAPH, insertNodes } from '@udecode/plate';

export const addVariable = (args: any, editor: MyEditor) => {
  insertNodes(
    editor,
    [
      {
        type: ELEMENT_CODE_LINE_V2,
        children: [
          {
            type: ELEMENT_STRUCTURED_VARNAME,
            children: [
              {
                text: args.label.split(' ').join(''),
              },
            ],
          },
          {
            type: ELEMENT_CODE_LINE_V2_CODE,
            children: [
              {
                text: `${args.value} ${args.unit || ''}`,
              },
            ],
          },
        ],
      },
    ],
    { at: [editor.children.length] }
  );
};

export const addCalculation = (args: any, editor: MyEditor) => {
  insertNodes(
    editor,
    [
      {
        type: ELEMENT_CODE_LINE_V2,
        children: [
          {
            type: ELEMENT_STRUCTURED_VARNAME,
            children: [
              {
                text: args.label.split(' ').join(''),
              },
            ],
          },
          {
            type: ELEMENT_CODE_LINE_V2_CODE,
            children: [
              {
                text: args.math_statement,
              },
            ],
          },
        ],
      },
    ],
    { at: [editor.children.length] }
  );
};

export const addParagraph = (args: any, editor: MyEditor) => {
  insertNodes(
    editor,
    [
      {
        type: ELEMENT_PARAGRAPH,
        children: [
          {
            text: args.label,
          },
        ],
      },
    ],
    { at: [editor.children.length] }
  );
};
