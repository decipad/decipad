import { Path } from 'slate';
import { Unit } from "@decipad/language";
import { TextRange } from './split-sentences';
import { normalizeUnitName, parseUnit } from '@decipad/language';
import { tokenize } from './tokenize';

export interface TextSentence {
  paragraphPath: Path,
  offset: number;
  length: number;
  text: string;
}

export interface AnnotatedSentence extends TextSentence {
  tokens: AnnotatedToken[]
};

export interface BaseAnnotation {
  type: string;
  confidence: number;
}
export interface UnitAnnotation extends BaseAnnotation {
  type: 'unit';
  unit: Unit
}
export interface NumberAnnotation extends BaseAnnotation {
  type: 'number';
  value?: number;
}
export interface VariableAnnotation extends BaseAnnotation {
  type: 'variable'
};

export type TokenAnnotation = UnitAnnotation | VariableAnnotation | NumberAnnotation;

export interface AnnotatedToken extends TextRange {
  annotation?: TokenAnnotation
};

export const boostConfidence = (s: AnnotatedSentence, dispatch: {[name: string]: AnnotationPatternDispatch}) => {
  for(const [, {pattern, action}] of Object.entries(dispatch)){
    const matches = matchPattern(s, pattern);
    if(matches.length){
      for(const m of matches){
        action(m)
      }
    }
  }
};

export const confidenceBoostPatterns: {[name: string]: AnnotationPatternDispatch} = {
  varNameNumber: {
    pattern: [
      {type: 'type', tokenType: 'variable'},
      {type: 'type', tokenType: 'number'}
    ],
    action: (s: PatternMatchResults) => {
      s.tokens[0].annotation!.confidence += 1;
      return s.tokens;
    }
  },
  varNameIsNumber: {
    pattern: [
      {type: 'type', tokenType: 'variable'},
      {type: 'text', text: /is/},
      {type: 'type', tokenType: 'number'}
    ],
    action: (s: PatternMatchResults) => {
      s.tokens[0].annotation!.confidence += 3;
      return s.tokens;
    }
  },
  numberUnit: {
    pattern: [
      {type: 'type', tokenType: 'number'},
      {type: 'type', tokenType: 'unit'}
    ],
    action:  (s: PatternMatchResults) => {
      s.tokens[1].annotation!.confidence += 1;
      return s.tokens;
    }
  }
};



export const tagNumber = (token: TextRange): AnnotatedToken => {
  const res = token as AnnotatedToken;
  if(/\d/.test(token.text)){
    res.annotation = {
      type: 'number',
      confidence: 1
    };
  }
  return res;
}

export const tagUnit = (token: TextRange, usedUnits: Set<string>): AnnotatedToken => {
  const res = token as AnnotatedToken;
  const unit = parseUnit(normalizeUnitName(token.text));
  if(unit.known || usedUnits?.has(unit.unit)){
    res.annotation = {
      type: 'unit',
      unit: unit,
      confidence: 1
    };
  }
  return res;
}
export const tagVariable = (token: TextRange, variables: Set<string>): AnnotatedToken => {
  const res = token as AnnotatedToken;
  if(token.text in variables){
    res.annotation = {
      type: 'number',
      confidence: 1,
    };
  }
  return res;
}

export interface PatternMatchResults {
  matched: boolean;
  tokens: AnnotatedToken[],
  pattern: PatternMatch,
  sentenceOffset: number,
  paragraphPath: Path
}

//export const matchPatterns = (sentence: AnnotatedToken[], patterns: PatternMatch[]): PatternMatchResults => {
//  let i=0;
//  while(i<sentence.length){
//    const token = sentence[i];
//    if(matchToken()
//
//  }
//};

export interface AnnotationPatternDispatch {
  pattern: PatternMatch;
  action: (m: PatternMatchResults) => AnnotatedToken[];
};
export interface InlineVarPatternDispatch {
  pattern: PatternMatch;
  action: (m: PatternMatchResults) => InlineVariable;
};




export const matchPattern = (s: AnnotatedSentence, pattern: PatternMatch): PatternMatchResults[] => {
  let sPos=0;
  let res: PatternMatchResults[] = [];

  while(sPos<s.tokens.length){
    let mPos=0;
    let matchFailed=false;
    const matchedTokens: AnnotatedToken[] = [];

    while(mPos<pattern.length && !matchFailed && (sPos+mPos)<s.tokens.length){
      const token = s.tokens[sPos+mPos];
      const match = pattern[mPos];
      if(tokenMatches(token, match)){
        matchedTokens.push(token);
      }
      else { matchFailed = true; }
      mPos++;
    }

    if(!matchFailed && matchedTokens.length === pattern.length){
      res.push({
        matched: true,
        pattern,
        sentenceOffset: s.offset,
        tokens: matchedTokens,
        paragraphPath: s.paragraphPath
      })
    }
    sPos++;
  }
  return res;
}

type BaseMatch = {
  type: string;
  optional?: boolean; // TODO
  multiple?: boolean; // TODO
}
export interface TextMatch extends BaseMatch {
  type: 'text';
  text: RegExp;
};
export interface TypeMatch extends BaseMatch {
  type: 'type';
  tokenType: 'unit' | 'number' | 'variable';
};
export interface WildcardMatch extends BaseMatch {
  type: 'wildcard';
};

type TokenMatch = TextMatch | TypeMatch | WildcardMatch;

type PatternMatch = TokenMatch[];

export const tokenMatches = (token: AnnotatedToken, match: TokenMatch) => {
  let matched = true;
  if(match.type === 'text' && !match?.text.test(token.text)){ return false; }
  if(match.type === 'type' && match.tokenType !== token?.annotation?.type){ return false; }
  if(match.type === 'wildcard'){}
  return matched;
}

export const annotateTokens = (sentence: TextSentence, usedUnits: Set<string>) => {
  let tokens = tokenize(sentence.text);
  console.log('XXXXXXXXXXXX', {tokens})
  tokens = tokens.map(t => ({
                   offset: t.offset + sentence.offset,
                   length: t.length,
                   text: t.text
                 }))
                 .map(tagNumber)
                 .map(t=> tagUnit(t, usedUnits));
                 //.map(t => tagVariable(t, new Set(existing.variables)));
  return {...sentence, tokens};
};

export const varDefPatterns: {[name: string]: InlineVarPatternDispatch} = {
  varNameIsNumberUnit: {
    pattern: [
      {type: 'wildcard'},
      {type: 'text', text: /was|is|of/},
      {type: 'type', tokenType: 'number'},
      {type: 'type', tokenType: 'unit'}
    ],
    action: (s: PatternMatchResults) => ({
      type: 'inlineVariable',
      paragraphPath: s.paragraphPath,
      varType: 'number',
      name: {
        text: s.tokens[0].text,
        offset: s.tokens[0].offset,
        length: s.tokens[0].length
      },
      number: {
        text: s.tokens[2].text,
        offset: s.tokens[2].offset,
        length: s.tokens[2].length
      },
      unit:{
        text: s.tokens[3].text,
        offset: s.tokens[3].offset,
        length: s.tokens[3].length
      } 
    })
  },
  //varNameIsBetweenNumbers: {
  //  pattern: [
  //    {type: 'wildcard'},
  //    {type: 'text', text: /is/},
  //    {type: 'text', text: /between|from/},
  //    {type: 'type', tokenType: 'number'},
  //    {type: 'text', text: /and|to/},
  //    {type: 'type', tokenType: 'number'},
  //    {type: 'type', tokenType: 'unit'}
  //  ],
  //  action: (s: PatternMatchResults) => ({
  //    type: 'inlineVariable',
  //    varType: 'numberRange',
  //    paragraphPath: s.paragraphPath,
  //    name: {
  //      text: s.tokens[0].text,
  //      offset: s.tokens[0].offset,
  //      length: s.tokens[0].length,
  //    },
  //    lowerLimit: {
  //      text: s.tokens[3].text,
  //      offset: s.tokens[3].offset,
  //      length: s.tokens[3].length,
  //    },
  //    upperLimit: {
  //      text: s.tokens[5].text,
  //      offset: s.tokens[5].offset,
  //      length: s.tokens[5].length,
  //    },
  //    unit: {
  //      text: s.tokens[6].text,
  //      offset: s.tokens[6].offset,
  //      length: s.tokens[6].length,
  //    },
  //  }),
  //},
  //numberUnitOfVariable: {
  //  pattern: [
  //    {type: 'type', tokenType: 'number'},
  //    {type: 'type', tokenType: 'unit'},
  //    {type: 'text', text: /of/},
  //    {type: 'wildcard'},
  //  ],
  //  action: (s: PatternMatchResults) => ({
  //    type: 'inlineVariable',
  //    varType: 'number',
  //    paragraphPath: s.paragraphPath,
  //    name: {
  //      text: s.tokens[3].text,
  //      offset: s.tokens[3].offset,
  //      length: s.tokens[3].length
  //    },
  //    number: {
  //      text: s.tokens[0].text,
  //      offset: s.tokens[0].offset,
  //      length: s.tokens[0].length
  //    },
  //    unit:{
  //      text: s.tokens[1].text,
  //      offset: s.tokens[1].offset,
  //      length: s.tokens[1].length
  //    } 
  //  })
  //},
  //numberVariable: {
  //  pattern: [
  //    {type: 'type', tokenType: 'number'},
  //    {type: 'type', tokenType: 'unit'},
  //  ],
  //  action: (s: PatternMatchResults) => ({
  //    type: 'inlineVariable',
  //    varType: 'number',
  //    paragraphPath: s.paragraphPath,
  //    number: {
  //      text: s.tokens[0].text,
  //      offset: s.tokens[0].offset,
  //      length: s.tokens[0].length
  //    },
  //    unit:{
  //      text: s.tokens[1].text,
  //      offset: s.tokens[1].offset,
  //      length: s.tokens[1].length
  //    } 
  //  })
  //},
  //number: {
  //  pattern: [
  //    {type: 'type', tokenType: 'number'},
  //  ],
  //  action: (s: PatternMatchResults) => ({
  //    type: 'inlineVariable',
  //    varType: 'number',
  //    paragraphPath: s.paragraphPath,
  //    number: {
  //      text: s.tokens[0].text,
  //      offset: s.tokens[0].offset,
  //      length: s.tokens[0].length
  //    },
  //  })
  //}
};

interface BaseInlineVariable {
  type: 'inlineVariable',
  varType: 'number' | 'numberRange',
  paragraphPath: Path,
  name?: TextRange,
  unit?: TextRange,
};
interface InlineNumber extends BaseInlineVariable {
  varType: 'number',
  number: TextRange 
};
interface InlineNumberRange extends BaseInlineVariable {
  varType: 'numberRange',
  lowerLimit: TextRange,
  upperLimit: TextRange
};
export type InlineVariable = InlineNumber | InlineNumberRange;

export const findInlineVariables = (s: AnnotatedSentence, dispatch: {[name: string]: InlineVarPatternDispatch}): InlineVariable[] => {
  let res = [];
  for(const [_, {pattern, action}] of Object.entries(dispatch)){
    const matches = matchPattern(s, pattern);
    if(matches.length){
      for(const m of matches){
        res.push({
          ...action(m),
         paragraphPath: s.paragraphPath
        });
      }
    }
  }
  return res;
}
