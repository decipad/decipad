import {
  AnnotatedSentence,
  annotateTokens,
  boostConfidence,
  Computer,
  confidenceBoostPatterns,
  findInlineVariables,
  InlineVariable,
  NormalizedNumber,
  splitSentences,
  TextRange,
  varDefPatterns,
} from '@decipad/computer';
import {
  DECORATE_INLINE_VARIABLE,
  MyDecorate,
  MyDecorateEntry,
  MyElement,
} from '@decipad/editor-types';
import { FractionLike } from '@decipad/fraction';
import { getNodeString, isElement } from '@udecode/plate';
import { evaluateSimpleFraction } from 'libs/language/src/interpreter';
import { SimpleFraction } from 'libs/language/src/interpreter/evaluate';
import { Expression } from 'libs/language/src/parser/ast-types';
import { BaseRange, Path } from 'slate';

export const decorateInlineVariables =
  (computer: Computer, elementType: MyElement['type']): MyDecorate =>
  (): MyDecorateEntry =>
  ([node, path]) => {
    if (!isElement(node) || node.type !== elementType) {
      return [];
    }
    const p: Paragraph = { path, text: getNodeString(node) };
    return decorateParagraph(p, computer);
  };

interface Paragraph {
  path: Path;
  text: string;
}

export const decorateParagraph = (p: Paragraph, computer: Computer) => {
  const sentences = splitSentences(p.text).map((s) => ({
    paragraphPath: p.path!,
    ...s,
  }));
  const annotatedSents: AnnotatedSentence[] = [];
  for (const s of sentences) {
    const variables = computer
      .getNamesDefined()
      .filter((n) => n.kind === 'variable')
      .map((n) => n.name);
    const as = annotateTokens(s, computer.getUsedUnits(), new Set(variables));
    annotatedSents.push(as);
    boostConfidence(as, confidenceBoostPatterns);
  }
  const inlineVars = annotatedSents.flatMap((s) =>
    findInlineVariables(s, varDefPatterns)
  );
  const decorations: RangeWithInlineVariable[] = inlineVarsToDecorations(
    inlineVars,
    computer
  );
  const decs = removeOverlappingRanges(decorations);
  return decs;
};

export const formatParsedNumber = (parsed: Expression, computer: Computer) => {
  return parsed?.type === 'literal' && parsed.args[0] === 'number'
    ? computer.formatNumber({kind: 'number', numberFormat: undefined}, parsed.args[1])
    : parsed?.type === 'function-call'
    ? computer.formatNumber(
        {kind: 'number', numberFormat: undefined},
        evaluateSimpleFraction(
          parsed as SimpleFraction
        ).getData() as FractionLike
      )
    : undefined;
};

export const inlineVarsToDecorations = (
  inlineVars: InlineVariable[],
  computer: Computer
) => {
  return inlineVars.flatMap((iv) => {
    const res = [];
    if (iv.name) {
      res.push({
        ...inlineVarToRange(iv.paragraphPath, iv.name),
        type: 'name' as const,
        [DECORATE_INLINE_VARIABLE]: true as const,
      });
    }
    if (iv.unit) {
      res.push({
        ...inlineVarToRange(iv.paragraphPath, iv.unit),
        type: 'unit' as const,
        [DECORATE_INLINE_VARIABLE]: true as const,
      });
    }
    if (iv.varType === 'number') {
      res.push({
        ...inlineVarToRange(iv.paragraphPath, iv.number),
        type: 'number' as const,
        ...iv.number,
        formatted: formatParsedNumber(iv.number.parsed!, computer),
        [DECORATE_INLINE_VARIABLE]: true as const,
      });
    }
    if (iv.varType === 'numberRange') {
      res.push({
        ...inlineVarToRange(iv.paragraphPath, iv.lowerLimit),
        ...iv.lowerLimit,
        type: 'lowerLimit' as const,
        [DECORATE_INLINE_VARIABLE]: true as const,
      });
      res.push({
        ...inlineVarToRange(iv.paragraphPath, iv.upperLimit),
        type: 'upperLimit' as const,
        ...iv.upperLimit,
        [DECORATE_INLINE_VARIABLE]: true as const,
      });
    }
    return res;
  });
};

export const inlineVarToRange = (
  paragraphPath: Path,
  range: TextRange
): BaseRange => ({
  anchor: {
    path: paragraphPath,
    offset: range.offset,
  },
  focus: {
    path: paragraphPath,
    offset: range.offset + range.length,
  },
});

// FIXME this should use an Interval Tree for performance
export const removeOverlappingRanges = (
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
      continue;
    }
    let overlap = false;
    for (const r of res) {
      if (decorationsOverlap(d, r)) {
        overlap = true;
        continue;
      }
    }
    if (!overlap) {
      res.push(d);
    }
  }
  return res;
};

export const decorationsOverlap = (
  d1: RangeWithInlineVariable,
  d2: RangeWithInlineVariable
) => {
  if (
    d2.anchor.offset < d1.anchor.offset &&
    d2.focus.offset <= d1.anchor.offset
  ) {
    return false;
  }
  if (
    d2.anchor.offset >= d1.focus.offset &&
    d2.focus.offset > d1.focus.offset
  ) {
    return false;
  }
  return true;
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
