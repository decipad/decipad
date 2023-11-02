import {
  ELEMENT_CAPTION,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ELEMENT_STRUCTURED_VARNAME,
  ELEMENT_VARIABLE_DEF,
  MyEditor,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import { requirePathBelowBlock } from '@decipad/editor-utils';
import {
  ELEMENT_PARAGRAPH,
  focusEditor,
  insertNodes,
  findNodePath,
  getNodeString,
  withoutNormalizing,
  removeNodes,
  setNodes,
} from '@udecode/plate';

export const addVariable = (args: any, editor: MyEditor) => {
  const path = editor.children.length;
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
    { at: [path] }
  );
  removeNodes(editor, { at: [path - 1] });
};

export const addCalculation = (args: any, editor: MyEditor) => {
  const path = editor.children.length;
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
    { at: [path] }
  );
  removeNodes(editor, { at: [path - 1] });
};

export const addParagraph = (args: any, editor: MyEditor) => {
  const path = editor.children.length;
  insertNodes(
    editor,
    [
      {
        type: ELEMENT_PARAGRAPH,
        children: [
          {
            text: args.text,
          },
        ],
      },
    ],
    { at: [path] }
  );
  removeNodes(editor, { at: [path - 1] });
};

export const turnVarToSlider = (args: any, editor: MyEditor) => {
  // sorry... :see_no_evil :face_with_pecking_eye emojis
  const element = editor.children.find(
    (child) =>
      child.type === ELEMENT_VARIABLE_DEF &&
      child.children[0].children[0].text === args.variable_name
  );
  console.log('>>>>>>> turnVarToSlider: ', element);
  if (element) {
    const path = findNodePath(editor, element);
    setNodes(
      editor,
      { variant: ELEMENT_SLIDER, coerceToType: element.coerceToType },
      { at: path }
    );
  }
};

export const turnVarToInputWidget = (args: any, editor: MyEditor) => {
  // sorry... :see_no_evil :face_with_pecking_eye emojis
  const element = editor.children.find(
    (child) =>
      child.type === ELEMENT_CODE_LINE_V2 &&
      child.children[0].children[0].text === args.variable_name
  );
  if (element && element.children[1]) {
    const path = findNodePath(editor, element);
    const expression = getNodeString(element.children[1]);

    withoutNormalizing(editor, () => {
      insertNodes(
        editor,
        [
          {
            id: element.blockId,
            type: ELEMENT_VARIABLE_DEF,
            variant: 'expression',
            coerceToType: element.coerceToType,
            children: [
              {
                type: ELEMENT_CAPTION,
                children: [{ text: args.variable_name }],
              },
              {
                type: ELEMENT_EXPRESSION,
                children: [{ text: expression }],
              },
            ],
          } as VariableDefinitionElement,
        ],
        { at: requirePathBelowBlock(editor, path) } // TODO: fix TS errors
      );
      removeNodes(editor, { at: path });
      focusEditor(editor);
    });
  }
};
