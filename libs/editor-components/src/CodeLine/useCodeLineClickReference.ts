import { useEffect } from 'react';
import { getExprRef, parseBlock } from '@decipad/computer';
import {
  ELEMENT_EXPRESSION_REF,
  ExpressionRefElement,
  MyEditor,
} from '@decipad/editor-types';

export const useCodeLineClickReference = (
  editor: MyEditor,
  isSelected: boolean,
  code: string
) => {
  useEffect(() => {
    if (!isSelected) return;

    const onClick = (ev: MouseEvent) => {
      const elementId = getClickedInlineDef(ev);
      if (!elementId) return;

      ev.preventDefault();

      const insertName = getInsertableValue(editor, elementId, code);
      if (!insertName) return;

      const referenceNode: Omit<ExpressionRefElement, 'id'> = {
        type: ELEMENT_EXPRESSION_REF,
        blockId: elementId,
        children: [{ text: insertName }],
      };

      console.log('INSERTING \n\n\n');

      editor.insertNode(referenceNode as ExpressionRefElement);
    };

    document.addEventListener('mousedown', onClick);

    return () => {
      document.removeEventListener('mousedown', onClick);
    };
  }, [editor, isSelected, code]);
};

const DELIM_END = /[\s({[,]$/;

const getInsertableValue = (
  editor: MyEditor,
  elementId: string,
  code: string
) => {
  const offset = editor.selection?.anchor.offset;
  const [left, right] = [code.slice(0, offset), code.slice(offset)];

  const variableName = getExprRef(elementId);
  if (!variableName) return null;

  const block = `${left} ${variableName} ${right}`;
  const insertable = parseBlock(block).error == null;
  if (!insertable) return null;

  return variableName;
};

const getClickedInlineDef = (ev: MouseEvent): string => {
  const { target } = ev;
  const inlineNumberEl =
    target instanceof HTMLElement ? getInlineElementParent(target) : null;

  return inlineNumberEl?.id || '';
};

const getInlineElementParent = (
  childElement: HTMLElement
): HTMLElement | null => {
  let element: HTMLElement | null = childElement;

  while (element) {
    const isInline =
      element?.dataset?.slateNode === 'element' &&
      element?.dataset?.slateInline === 'true';

    if (isInline) return element;

    element = element.parentElement;
  }

  return null;
};
