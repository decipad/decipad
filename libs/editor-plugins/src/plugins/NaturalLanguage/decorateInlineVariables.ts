import {
  annotateTokens,
  boostConfidence,
  confidenceBoostPatterns,
  splitSentences,
  varDefPatterns,
  findInlineVariables,
  AnnotatedSentence,
  Computer,
  NormalizedNumber,
} from '@decipad/computer';

import { MyDecorate, MyDecorateEntry, MyElement } from '@decipad/editor-types';
import { DECORATE_INLINE_VARIABLE } from '@decipad/editor-types';
import { BaseRange } from 'slate';
import { getNodeString, isElement } from '@udecode/plate';

export const decorateInlineVariables =
  (computer: Computer, elementType: MyElement['type']): MyDecorate =>
  (): MyDecorateEntry =>
  ([node, path]) => {
    if (!isElement(node) || node.type !== elementType) {
      return [];
    }
    const p = { path, text: getNodeString(node) };
    const sentences = splitSentences(p.text).map((s) => ({
      paragraphPath: p.path!,
      ...s,
    }));
    let annotatedSents: AnnotatedSentence[] = [];
    for (const s of sentences) {
      const as = annotateTokens(s, computer.getUsedUnits());
      annotatedSents.push(as);
      boostConfidence(as, confidenceBoostPatterns);
    }
    const inlineVars = annotatedSents.flatMap((s) =>
      findInlineVariables(s, varDefPatterns)
    );
    console.log('XXXXXXXXXXx', {inlineVars})
    const decorations: RangeWithInlineVariable[] =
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
            normalized: iv.number.normalized,
            separators: iv.number.separators,
            value: iv.number.value,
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
            normalized: iv.lowerLimit.normalized,
            separators: iv.lowerLimit.separators,
            value:      iv.lowerLimit.value,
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
            normalized: iv.upperLimit.normalized,
            separators: iv.upperLimit.separators,
            value:      iv.upperLimit.value,
            [DECORATE_INLINE_VARIABLE]: true as const,
          });
        }
        return res;
      });
    const decs = removeOverlapingDecorations(decorations);
    return decs;
  };

const removeOverlapingDecorations = (
  decorations: RangeWithInlineVariable[]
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

// FIXME
// this does not prevent overlapping decorations
// sorting by length is not enough
// must take into account ranges already taken
const decorationsOverlap = (
  d1: RangeWithInlineVariable,
  d2: RangeWithInlineVariable
) => {
  if (
    d2.anchor.offset >= d1.anchor.offset &&
    d2.anchor.offset < d1.focus.offset
  ) {
    return true;
  }
  if (
    d2.focus.offset > d1.anchor.offset &&
    d2.focus.offset <= d1.focus.offset
  ) {
    return true;
  }
  return false;
};

type RangeWithInlineNumber = BaseRange & Omit<NormalizedNumber, 'original'> & {
  type: 'number' | 'lowerLimit' | 'upperLimit',
  [DECORATE_INLINE_VARIABLE]: true;
}
type RangeWithInlineVariableComponentType = BaseRange & {
  type: | 'name' | 'unit' 
  [DECORATE_INLINE_VARIABLE]: true;
};
export type RangeWithInlineVariable = RangeWithInlineNumber | RangeWithInlineVariableComponentType;
