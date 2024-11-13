import { getExprRef, parseStatement } from '@decipad/remote-computer';
import type {
  MathElement,
  MetricElement,
  MyEditor,
  MyElement,
  MyNode,
  MyTabEditor,
  SmartRefElement,
} from '@decipad/editor-types';
import {
  ELEMENT_H2,
  ELEMENT_H3,
  ELEMENT_MATH,
  ELEMENT_METRIC,
  ELEMENT_PARAGRAPH,
  ELEMENT_SMART_REF,
  MARK_MAGICNUMBER,
} from '@decipad/editor-types';
import { assert, last } from '@decipad/utils';
import { nanoid } from 'nanoid';
import { Path, Point } from 'slate';
import {
  getBlockAbove,
  getNodeString,
  insertText,
  isElement,
} from '@udecode/plate-common';
import { Computer } from '@decipad/computer-interfaces';
import { isFlagEnabled } from '@decipad/feature-flags';
import { convertExpressionToSmartRef as actualConvertExpressionToSmartRef } from './convertExpressionToSmartRef';
import { CODE_BLOCK_TYPES, RICH_TEXT_BLOCK_TYPES } from './block';
import { insertNodes } from './insertNodes';

export const DRAG_BLOCK_ID = 'block-id';
export const DRAG_BLOCK_ID_CONTENT_TYPE = 'text/x-block-id';

export const DRAG_EXPRESSION = 'expression';
export const DRAG_EXPRESSION_CONTENT_TYPE = 'text/x-expression';

export const DEPRECATED_DRAG_EXPRESSION_IN_FRAGMENT =
  'deprecated-expression-fragment';

const magicNumberAllowedTypes = [
  ...RICH_TEXT_BLOCK_TYPES,
  ELEMENT_H2,
  ELEMENT_H3,
];

export type InsertSmartRefOptions = {
  computer: Computer;
  at: Point;
  // For testing only
  convertExpressionToSmartRef?: typeof actualConvertExpressionToSmartRef;
} & (
  | { expression: string; blockId?: undefined }
  | { expression?: undefined; blockId: string }
);

export const insertSmartRef = (
  editor: MyEditor,
  {
    computer,
    at,
    convertExpressionToSmartRef = actualConvertExpressionToSmartRef,
    expression,
    blockId,
  }: InsertSmartRefOptions
) => {
  const [blockAbove, blockAbovePath] =
    getBlockAbove<MyElement>(editor, { at }) ?? [];
  if (!blockAbove || !blockAbovePath || !isElement(blockAbove)) {
    return;
  }

  // Inserting into code context
  if (CODE_BLOCK_TYPES.includes(blockAbove.type)) {
    const { textBefore: precedingText = '', textAfter: followingText = '' } =
      findTextBeforeAndAfterPoint(blockAbove, blockAbovePath, at) ?? {};

    const { textBefore, textAfter } = surroundWithPlusSigns(
      precedingText,
      followingText
    );

    // Insert expression as text
    if (expression) {
      insertText(editor, textBefore + expression + textAfter, { at });
      return;
    }

    // Otherwise, insert as smart ref element
    assert(!!blockId);
    const smartId = computer.getBlockIdAndColumnId$.get(blockId);
    if (!smartId) return;

    const smartRef: SmartRefElement = {
      id: nanoid(),
      type: ELEMENT_SMART_REF,
      blockId: smartId[0],
      columnId: smartId[1],
      children: [{ text: '' }],
    };

    insertNodes(editor, [{ text: textBefore }, smartRef, { text: textAfter }], {
      at,
    });

    return;
  }

  let safeBlockId = blockId;

  // Convert expression to block ID
  if (!safeBlockId) {
    assert(!!expression);
    assert('rootEditor' in editor);
    const tabEditor = editor as MyTabEditor;
    safeBlockId = convertExpressionToSmartRef(tabEditor.rootEditor, {
      expression,
    });
  }

  // Inserting into empty paragraph
  if (
    blockAbove.type === ELEMENT_PARAGRAPH &&
    getNodeString(blockAbove).trim().length === 0
  ) {
    // Insert functions as math blocks
    const result = computer.getBlockIdResult$.get(blockId);
    if (result && result.result?.type.kind === 'function') {
      const math: MathElement = {
        id: nanoid(),
        type: ELEMENT_MATH,
        blockId: safeBlockId,
        children: [{ text: '' }],
      };

      insertNodes(editor, [math], { at });
      return;
    }

    // Otherwise, insert as metric block (subject to feature flag)
    if (isFlagEnabled('METRIC_BLOCK')) {
      const metric: MetricElement = {
        id: nanoid(),
        type: ELEMENT_METRIC,
        blockId: safeBlockId,
        comparisonBlockId: '',
        comparisonDescription: '',
        caption: 'Metric',
        children: [{ text: '' }],
      };

      insertNodes(editor, [metric], { at });
      return;
    }
  }

  // Inserting into non-empty rich-text
  if (magicNumberAllowedTypes.includes(blockAbove.type)) {
    insertNodes(
      editor,
      [
        {
          text: getExprRef(safeBlockId),
          [MARK_MAGICNUMBER]: true,
        },
      ],
      { at }
    );
  }
};

export const findTextBeforeAndAfterPoint = (
  blockAbove: MyElement,
  blockAbovePath: Path,
  { path, offset }: Point
) => {
  const [myBlockIndex] = Path.relative(path, blockAbovePath);
  if (myBlockIndex == null) {
    return;
  }

  const blocksBefore = blockAbove.children.slice(0, myBlockIndex);
  const blocksAfter = blockAbove.children.slice(myBlockIndex + 1);
  const blockItself = blockAbove.children[myBlockIndex];

  if (blockItself == null) {
    return;
  }

  const getText = (blocks: MyNode[]): string =>
    blocks.reduce(
      (acc, item) =>
        acc +
        (isElement(item) && item.type === ELEMENT_SMART_REF
          ? 'smartrefplaceholder'
          : getNodeString(item)),
      ''
    );

  const textBefore =
    getText(blocksBefore) + getText([blockItself]).slice(0, offset);
  const textAfter = getText([blockItself]).slice(offset) + getText(blocksAfter);

  return { textBefore, textAfter };
};

/**
 * Attempt to parse surrounded with +, suffixed with +, and prefixed with +.
 * The first good parse gets used.
 *
 * Allows people to drag "a + b + c" without using the keyboard
 */
const surroundWithPlusSigns = (
  precedingText: string,
  followingText: string
) => {
  const hypotheses = [
    [' + ', ' + '],
    [' ', ' + '],
    [' + ', ' '],
  ];
  for (let [textBefore, textAfter] of hypotheses) {
    if (
      parseStatement(
        `${precedingText + textBefore}smartRef${textAfter}${followingText}`
      ).solution
    ) {
      if (textBefore[0] === ' ' && last(precedingText) === ' ') {
        textBefore = textBefore.slice(1);
      }
      if (last(textAfter) === ' ' && followingText[0] === ' ') {
        textAfter = textAfter.slice(0, -1);
      }
      return { textBefore, textAfter };
    }
  }

  return { textBefore: ' ', textAfter: ' ' };
};
