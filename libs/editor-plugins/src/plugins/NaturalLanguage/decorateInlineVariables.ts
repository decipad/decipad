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

import {
  DECORATE_INLINE_VARIABLE,
  MyDecorate,
  MyDecorateEntry,
  MyElement,
} from '@decipad/editor-types';
import { BaseRange } from 'slate';
import { getNodeString, isElement } from '@udecode/plate';
import { evaluateSimpleFraction } from 'libs/language/src/interpreter';
import { SimpleFraction } from 'libs/language/src/interpreter/evaluate';
import { FractionLike } from '@decipad/fraction';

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
    const annotatedSents: AnnotatedSentence[] = [];
    for (const s of sentences) {
      const variables = computer
          .getNamesDefined()
          .filter(n => n.kind === 'variable')
          .map(n => n.name);
      const as = annotateTokens(s, computer.getUsedUnits(), new Set(variables));
      annotatedSents.push(as);
      boostConfidence(as, confidenceBoostPatterns);
    }
    const inlineVars = annotatedSents.flatMap((s) =>
      findInlineVariables(s, varDefPatterns)
    );
    const decorations: RangeWithInlineVariable[] = inlineVars.flatMap((iv) => {
      const res = [];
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
          ...iv.number,
          value:
            iv.number.parsed?.type === 'literal' &&
            iv.number.parsed.args[0] === 'number'
              ? computer.formatNumber(null, iv.number.parsed.args[1], 10)
              : iv.number?.parsed?.type === 'function-call'
              ? computer.formatNumber(
                  null,
                  evaluateSimpleFraction(
                    iv.number.parsed as SimpleFraction
                  ).getData() as FractionLike,
                  10
                )
              : undefined,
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
          ...iv.lowerLimit,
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
          ...iv.upperLimit,
          [DECORATE_INLINE_VARIABLE]: true as const,
        });
      }
      return res;
    });
    const decs = removeOverlapingDecorations(decorations);
    return decs;
  };

// FIXME
// this does not prevent overlapping decorations
// sorting by length is not enough
// must take into account ranges already taken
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
    let overlap = false;
    for (const r of res) {
      if (decorationsOverlap(d, r)) {
        overlap = true;
      }
    }
    if (!overlap) {
      res.push(d);
    }
  }
  return res;
};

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

type RangeWithInlineNumber = BaseRange &
  Omit<NormalizedNumber, 'original'> & {
    type: 'number' | 'lowerLimit' | 'upperLimit';
    [DECORATE_INLINE_VARIABLE]: true;
  };
type RangeWithInlineVariableComponentType = BaseRange & {
  type: 'name' | 'unit';
  [DECORATE_INLINE_VARIABLE]: true;
};
export type RangeWithInlineVariable =
  | RangeWithInlineNumber
  | RangeWithInlineVariableComponentType;
