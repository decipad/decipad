import {
  annotateTokens,
  boostConfidence,
  Computer,
  confidenceBoostPatterns,
  splitSentences,
  varDefPatterns,
  findInlineVariables,
  InlineVariable,
  AnnotatedSentence,
} from '@decipad/computer';
import {
  MyDecorate,
  MyDecorateEntry,
  MyEditor,
  MyElement,
  MyPlatePlugin,
  ParagraphElement,
} from '@decipad/editor-types';
import {
  ELEMENT_PARAGRAPH,
  findNodePath,
  getNodeString,
  isElement,
} from '@udecode/plate';
import { DECORATE_INLINE_VARIABLE } from '@decipad/editor-types';
import { BaseRange } from 'slate';

export const createNaturalLanguagePlugin = (
  computer: Computer
): MyPlatePlugin => {
  let parElems: ParagraphElement[] = [];
  return {
    key: ELEMENT_PARAGRAPH,
    isElement: true,
    decorate: decorateInlineVariables(
      computer,
      ELEMENT_PARAGRAPH,
      parElems
    ),
    handlers: {
      onChange: (editor) => () => {
        parElems = editor.children.filter(
          (c) => c?.type === ELEMENT_PARAGRAPH
        ) as ParagraphElement[];
      },
    },
  };
};

const decorateInlineVariables =
  (
    computer: Computer,
    elementType: MyElement['type'],
    parElems: ParagraphElement[]
  ): MyDecorate =>
  (editor: MyEditor): MyDecorateEntry =>
  ([node, path]) => {
    if (isElement(node) && node.type !== elementType) {
      return [];
    }
    console.log('XXXXXXXXXXX', { parElems });
    console.log('XXXXXXXXXXX', { node, path });
    const paragraphs = parElems.flatMap((p) => {
      console.log('XXXXXXXXXXXX', { p });
      const path = findNodePath(editor, p);
      return path
        ? {
            path,
            text: getNodeString(p),
          }
        : [];
    });
    const sentences = paragraphs.flatMap((p) =>
      splitSentences(p.text).map((s) => ({ paragraphPath: p.path!, ...s }))
    );
    let annotatedSents: AnnotatedSentence[] = [];
    for (const s of sentences) {
      const as = annotateTokens(s, computer.getUsedUnits());
      annotatedSents.push(as);
      boostConfidence(as, confidenceBoostPatterns);
    }
    console.log('XXXXXXXXXXXXxx', { annotatedSents });
    const inlineVars = annotatedSents.flatMap((s) =>
      findInlineVariables(s, varDefPatterns)
    );
    console.log('XXXXXXXXXXXXxx', { inlineVars });
    const decorations: RangeWithInlineVariableComponentType[] =
      inlineVars.flatMap((iv) => {
        let res = [];
        if (iv.name) {
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.name.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.name.offset + iv.name.length,
            },
            type: 'name' as const,
            [DECORATE_INLINE_VARIABLE]: true as const,
          });
        }
        if (iv.unit) {
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.unit.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.unit.offset + iv.unit.length,
            },
            type: 'unit' as const,
            [DECORATE_INLINE_VARIABLE]: true as const,
          });
        }
        if (iv.varType === 'number') {
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.number.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.number.offset + iv.number.length,
            },
            type: 'number' as const,
            [DECORATE_INLINE_VARIABLE]: true as const,
          });
        }
        if (iv.varType === 'numberRange') {
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.lowerLimit.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.lowerLimit.offset + iv.lowerLimit.length,
            },
            type: 'lowerLimit' as const,
            [DECORATE_INLINE_VARIABLE]: true as const,
          });
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.upperLimit.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.upperLimit.offset + iv.upperLimit.length,
            },
            type: 'upperLimit' as const,
            [DECORATE_INLINE_VARIABLE]: true as const,
          });
        }
        return res;
      });
    console.log('XXXXXXXXXXXXxx', { decorations });
    const decs = removeOverlapingDecorations(decorations);
    console.log('XXXXXXXXXXXXxx', { decs });
    //const decorations = annotatedSents.flatMap(as => as.tokens.flatMap(t => {
    //  if(!t.annotation){ return []; }
    //  const type = t.annotation.type === 'number' ? DECORATE_INLINE_NUMBER : DECORATE_INLINE_UNIT;
    //  return {
    //    anchor: {path: as.paragraphPath, offset: as.offset+t.offset},
    //    focus: {path: as.paragraphPath, offset: as.offset+t.offset+t.length},
    //    [DECORATE_INLINE_NUMBER]: true
    //  };
    //}));
    return decs;
  };

const removeOverlapingDecorations = (
  decorations: RangeWithInlineVariableComponentType[]
) => {
  const res = [];
  const decs = decorations.sort(
    (a, b) =>
      b.focus.offset - b.anchor.offset - (a.focus.offset - a.anchor.offset)
  );
  for (const d of decs) {
    if (!res.length) {
      res.push(d);
    }
    if (!decorationsOverlap(d, res[res.length - 1])) {
      res.push(d);
    }
  }
  return res;
};

const decorationsOverlap = (
  d1: RangeWithInlineVariableComponentType,
  d2: RangeWithInlineVariableComponentType
) => {
  if (
    d2.anchor.offset >= d1.anchor.offset &&
    d2.anchor.offset <= d1.focus.offset
  ) {
    return true;
  }
  if (
    d2.focus.offset >= d1.anchor.offset &&
    d2.focus.offset <= d1.focus.offset
  ) {
    return true;
  }
  return false;
};

type RangeWithInlineVariableComponentType = BaseRange & {
  type: 'number' | 'name' | 'unit' | 'lowerLimit' | 'upperLimit';
  [DECORATE_INLINE_VARIABLE]: true;
};
