import { ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import { InteractiveLanguageElement } from '../types';

export const Paragraph: InteractiveLanguageElement = {
  type: ELEMENT_PARAGRAPH,
  isStructural: true,
  // resultsInNameAndExpression: true,
  // getNameAndExpressionFromElement: weakMapMemoizeInteractiveElementOutput(
  //   (editor: MyEditor, element: MyElement) => {
  //     assertElementType(element, ELEMENT_PARAGRAPH);
  //     if (element.children.length < 2) {
  //       return null;
  //     }
  //
  //     const bubbles = element.children.filter(
  //       (el) => ELEMENT_BUBBLE in el && el[ELEMENT_BUBBLE] === true && el.text
  //     );
  //
  //     const exprs = bubbles.map((exp, idx) => ({
  //       id: `${element.id}__${idx}`.replace('-', ''),
  //       name: `${element.id}__${idx}`.replace('-', ''),
  //       expression: parseOneExpression(exp.text),
  //     }));
  //
  //     console.log('ELEMENT_PARAGRAPH', element);
  //     console.log('BUBBLES', exprs);
  //
  //     return exprs || null;
  //
  //     // const parseErrors: ParseError[] = [];
  //     // const variableName = getNodeString(element.children[0]);
  //
  //     // if (element.variant === 'expression') {
  //     //   const value = getNodeString(element.children[1]);
  //     //   try {
  //     //     const block = parseOneBlock(value);
  //     //     if (block.args.length === 1 && isExpression(block.args[0])) {
  //     //       return { name: variableName, expression: block.args[0] };
  //     //     }
  //     //     // eslint-disable-next-line no-empty
  //     //   } catch (err) {
  //     //     const path = findNodePath(editor, element);
  //     //     if (path) {
  //     //       parseErrors.push({
  //     //         error: (err as Error).message,
  //     //         elementId: element.id,
  //     //       });
  //     //     }
  //     //   }
  //     // } else if (element.variant === 'slider') {
  //     //   const expression = getNodeString(element.children[1]);
  //     //   try {
  //     //     return {
  //     //       name: variableName,
  //     //       expression: parseOneExpression(expression),
  //     //       parseErrors,
  //     //     };
  //     //   } catch (err) {
  //     //     return {
  //     //       name: variableName,
  //     //       parseErrors: [
  //     //         {
  //     //           elementId: element.id,
  //     //           error: (err as Error).message,
  //     //         },
  //     //       ],
  //     //     };
  //     //   }
  //     // }
  //
  //     return null;
  //   }
  // ),
};
