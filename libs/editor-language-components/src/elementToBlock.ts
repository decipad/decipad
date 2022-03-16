import { Editor, interactiveElementKinds } from '@decipad/editor-types';
import { AST } from '@decipad/language';
import { InteractiveLanguageElement } from './types';

type Element = Editor['children'][number];

const interactiveElements: Array<InteractiveLanguageElement>  = [CodeBlock, ];

export const elementToExpression(element: Element): AST.Block | null {

}
