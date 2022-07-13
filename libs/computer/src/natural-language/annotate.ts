import { Path } from 'slate';
import {
  parseOneExpression,
  Unit,
  normalizeUnitName,
  parseUnit,
} from '@decipad/language';
import { TextRange } from './split-sentences';
import { tokenize } from './tokenize';
import { NormalizedNumber, normalizeNumber } from './find-numbers';

export interface TextSentence {
  paragraphPath: Path;
  offset: number;
  length: number;
  text: string;
}

export interface AnnotatedSentence extends TextSentence {
  tokens: AnnotatedToken[];
}

export interface BaseAnnotation {
  type: string;
  confidence: number;
}
export interface UnitAnnotation extends BaseAnnotation {
  type: 'unit';
  unit: Unit;
}
export interface NumberAnnotation extends BaseAnnotation {
  type: 'number';
  value?: number;
}
export interface VariableAnnotation extends BaseAnnotation {
  type: 'variable';
}

export type TokenAnnotation =
  | UnitAnnotation
  | VariableAnnotation
  | NumberAnnotation;

export interface AnnotatedToken extends TextRange {
  annotation?: TokenAnnotation;
}

export const boostConfidence = (
  s: AnnotatedSentence,
  dispatch: { [name: string]: AnnotationPatternDispatch }
) => {
  for (const [, { pattern, action }] of Object.entries(dispatch)) {
    const matches = matchPattern(s, pattern);
    if (matches.length) {
      for (const m of matches) {
        action(m);
      }
    }
  }
};

export const confidenceBoostPatterns: {
  [name: string]: AnnotationPatternDispatch;
} = {
  varNameNumber: {
    pattern: [
      { type: 'type', tokenType: 'variable' },
      { type: 'type', tokenType: 'number' },
    ],
    action: (s: PatternMatchResults) => {
      if (s.tokens[0].annotation) {
        s.tokens[0].annotation.confidence += 1;
      }
      return s.tokens;
    },
  },
  varNameIsNumber: {
    pattern: [
      { type: 'type', tokenType: 'variable' },
      { type: 'text', text: /is/ },
      { type: 'type', tokenType: 'number' },
    ],
    action: (s: PatternMatchResults) => {
      if (s.tokens[0].annotation) {
        s.tokens[0].annotation.confidence += 3;
      }
      return s.tokens;
    },
  },
  numberUnit: {
    pattern: [
      { type: 'type', tokenType: 'number' },
      { type: 'type', tokenType: 'unit' },
    ],
    action: (s: PatternMatchResults) => {
      if (s.tokens[1].annotation) {
        s.tokens[1].annotation.confidence += 1;
      }
      return s.tokens;
    },
  },
};

export const tagNumber = (token: TextRange): AnnotatedToken => {
  const res = token as AnnotatedToken;
  if (/\d/.test(token.text)) {
    res.annotation = {
      type: 'number',
      confidence: 1,
    };
  }
  return res;
};

export const tagUnit = (
  token: TextRange,
  usedUnits: Set<string>
): AnnotatedToken => {
  const res = token as AnnotatedToken;
  const unit = parseUnit(normalizeUnitName(token.text));
  if (unit.known || usedUnits?.has(unit.unit)) {
    res.annotation = {
      type: 'unit',
      unit,
      confidence: 1,
    };
  }
  return res;
};
export const tagVariable = (
  token: TextRange,
  variables: Set<string>
): AnnotatedToken => {
  const res = token as AnnotatedToken;
  if (variables.has(token.text)) {
    res.annotation = {
      type: 'variable',
      confidence: 1,
    };
  }
  return res;
};

export interface PatternMatchResults {
  matched: boolean;
  tokens: AnnotatedToken[];
  pattern: PatternMatch;
  sentenceOffset: number;
  paragraphPath: Path;
}

export interface AnnotationPatternDispatch {
  pattern: PatternMatch;
  action: (m: PatternMatchResults) => AnnotatedToken[];
}
export interface InlineVarPatternDispatch {
  pattern: PatternMatch;
  action: (m: PatternMatchResults) => InlineVariable;
}

export const matchPattern = (
  s: AnnotatedSentence,
  pattern: PatternMatch
): PatternMatchResults[] => {
  let sPos = 0;
  const res: PatternMatchResults[] = [];

  while (sPos < s.tokens.length) {
    let mPos = 0;
    let matchFailed = false;
    const matchedTokens: AnnotatedToken[] = [];

    while (
      mPos < pattern.length &&
      !matchFailed &&
      sPos + mPos < s.tokens.length
    ) {
      const token = s.tokens[sPos + mPos];
      const match = pattern[mPos];
      if (tokenMatches(token, match)) {
        matchedTokens.push(token);
      } else {
        matchFailed = true;
      }
      mPos++;
    }

    if (!matchFailed && matchedTokens.length === pattern.length) {
      res.push({
        matched: true,
        pattern,
        sentenceOffset: s.offset,
        tokens: matchedTokens,
        paragraphPath: s.paragraphPath,
      });
    }
    sPos++;
  }
  return res;
};

type BaseMatch = {
  type: string;
  optional?: boolean; // TODO
  multiple?: boolean; // TODO
};
export interface TextMatch extends BaseMatch {
  type: 'text';
  text: RegExp;
}
export interface TypeMatch extends BaseMatch {
  type: 'type';
  tokenType: 'unit' | 'number' | 'variable';
}
export interface WildcardMatch extends BaseMatch {
  type: 'wildcard';
}

type TokenMatch = TextMatch | TypeMatch | WildcardMatch;

export type PatternMatch = TokenMatch[];

export const tokenMatches = (token: AnnotatedToken, match: TokenMatch) => {
  if (match.type === 'text' && !match?.text.test(token.text)) {
    return false;
  }
  if (match.type === 'type' && match.tokenType !== token?.annotation?.type) {
    return false;
  }
  if (match.type === 'wildcard') {
    // PASS
  }
  return true;
};

export const annotateTokens = (
  sentence: TextSentence,
  usedUnits: Set<string>,
  usedVariables: Set<string>
): AnnotatedSentence => {
  const tokens: AnnotatedToken[] = tokenize(sentence.text)
    .map((t) => ({
      offset: t.offset + sentence.offset,
      length: t.length,
      text: t.text,
    }))
    .map(tagNumber)
    .map((t) => tagUnit(t, usedUnits))
    .map((t) => tagVariable(t, usedVariables));
  return { ...sentence, tokens };
};

export const tokenRange = (token: AnnotatedToken) => ({
  text: token.text,
  offset: token.offset,
  length: token.length,
});

export const numberToken = (token: AnnotatedToken) => {
  const tR = tokenRange(token);
  const nN = normalizeNumber(token.text);
  let parsed;
  try {
    parsed = parseOneExpression(nN.normalized);
  } catch (e) {
    // do nothing
  }
  return {
    ...tR,
    ...nN,
    parsed,
  };
};

export const varDefPatterns: { [name: string]: InlineVarPatternDispatch } = {
  varNameIsNumberUnit: {
    pattern: [
      { type: 'wildcard' },
      { type: 'text', text: /was|is|of/ },
      { type: 'type', tokenType: 'number' },
      { type: 'type', tokenType: 'unit' },
    ],
    action: (s: PatternMatchResults) => ({
      type: 'inlineVariable',
      paragraphPath: s.paragraphPath,
      varType: 'number',
      name: tokenRange(s.tokens[0]),
      number: numberToken(s.tokens[2]),
      unit: tokenRange(s.tokens[3]),
    }),
  },
  varNameIsBetweenNumbers: {
    pattern: [
      { type: 'wildcard' },
      { type: 'text', text: /is/ },
      { type: 'text', text: /between|from/ },
      { type: 'type', tokenType: 'number' },
      { type: 'text', text: /and|to/ },
      { type: 'type', tokenType: 'number' },
      { type: 'type', tokenType: 'unit' },
    ],
    action: (s: PatternMatchResults) => ({
      type: 'inlineVariable',
      varType: 'numberRange',
      paragraphPath: s.paragraphPath,
      name: tokenRange(s.tokens[0]),
      lowerLimit: numberToken(s.tokens[3]),
      upperLimit: numberToken(s.tokens[5]),
      unit: tokenRange(s.tokens[6]),
    }),
  },
  numberUnitOfVariable: {
    pattern: [
      { type: 'type', tokenType: 'number' },
      { type: 'type', tokenType: 'unit' },
      { type: 'text', text: /of/ },
      { type: 'wildcard' },
    ],
    action: (s: PatternMatchResults) => ({
      type: 'inlineVariable',
      varType: 'number',
      paragraphPath: s.paragraphPath,
      name: tokenRange(s.tokens[3]),
      number: numberToken(s.tokens[0]),
      unit: tokenRange(s.tokens[1]),
    }),
  },
  numberUnit: {
    pattern: [
      { type: 'type', tokenType: 'number' },
      { type: 'type', tokenType: 'unit' },
    ],
    action: (s: PatternMatchResults) => ({
      type: 'inlineVariable',
      varType: 'number',
      paragraphPath: s.paragraphPath,
      number: numberToken(s.tokens[0]),
      unit: tokenRange(s.tokens[1]),
    }),
  },
  number: {
    pattern: [{ type: 'type', tokenType: 'number' }],
    action: (s: PatternMatchResults) => ({
      type: 'inlineVariable',
      varType: 'number',
      paragraphPath: s.paragraphPath,
      number: numberToken(s.tokens[0]),
    }),
  },
};

interface BaseInlineVariable {
  type: 'inlineVariable';
  varType: 'number' | 'numberRange';
  paragraphPath: Path;
  name?: TextRange;
  unit?: TextRange;
}
export type NumberTextRange = TextRange & NormalizedNumber;
interface InlineNumber extends BaseInlineVariable {
  varType: 'number';
  number: NumberTextRange;
}
interface InlineNumberRange extends BaseInlineVariable {
  varType: 'numberRange';
  lowerLimit: NumberTextRange;
  upperLimit: NumberTextRange;
}
// TODO InlineDate
export type InlineVariable = InlineNumber | InlineNumberRange;

export const findInlineVariables = (
  s: AnnotatedSentence,
  dispatch: { [name: string]: InlineVarPatternDispatch }
): InlineVariable[] => {
  const res = [];
  for (const [, { pattern, action }] of Object.entries(dispatch)) {
    const matches = matchPattern(s, pattern);
    if (matches.length) {
      for (const m of matches) {
        res.push({
          ...action(m),
          paragraphPath: s.paragraphPath,
        });
      }
    }
  }
  return res;
};
