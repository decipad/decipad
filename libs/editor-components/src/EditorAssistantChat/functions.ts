import {
  ELEMENT_CAPTION,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ELEMENT_STRUCTURED_VARNAME,
  ELEMENT_VARIABLE_DEF,
  MyEditor,
  MyElement,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import { requirePathBelowBlock } from '@decipad/editor-utils';
//import { useComputer } from '@decipad/react-contexts';
import {
  ELEMENT_PARAGRAPH,
  focusEditor,
  insertNodes,
  setNodes,
  findNodePath,
  findNode,
  getNodeString,
  withoutNormalizing,
  removeNodes,
} from '@udecode/plate';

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

export const turnVarToInputWidget = (args: any, editor: MyEditor) => {
  // sorry... :see_no_evil :face_with_pecking_eye emojis
  const element = editor.children.find(
    (child) =>
      child.type === ELEMENT_CODE_LINE_V2 &&
      child.children[0].children[0].text === args.variable_name
  );
  console.log('element: ', element);
  if (element && element.children[1]) {
    // const coercedKind =
    // variant === 'toggle'
    //   ? 'boolean'
    //   : variant === 'expression'
    //   ? 'number'
    //   : variant;

    // const date =
    //   parseableType.kind === 'date' ? parseableType.dateGranularity : 'day';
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
