import { Path } from 'slate';
import { Unit } from "@decipad/language";
import { TextRange } from './split-sentences';
import { parseUnit } from 'libs/language/src/units';
import { tokenize } from './tokenize';

export interface TextSentence {
  paragraphPath: Path,
  offset: number;
  length: number;
  text: string;
}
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
  annotation: TokenAnnotation
};

export const boostConfidence = (sentence: AnnotatedToken[], dispatch: {[name: string]: PatternDispatch}) => {
  for(const [_, {pattern, action}] of Object.entries(dispatch)){
    const matches = matchPattern(sentence, pattern);
    if(matches.length){
      for(const m of matches){
        console.log(m.tokens.map(t => `${t.text} ${t.annotation.confidence}`))
        action(m.tokens)
      }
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

export const tagUnit = (token: TextRange): AnnotatedToken => {
  const res = token as AnnotatedToken;
  const unit = parseUnit(token.text);
  if(unit.known){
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
  pattern: PatternMatch 
}

//export const matchPatterns = (sentence: AnnotatedToken[], patterns: PatternMatch[]): PatternMatchResults => {
//  let i=0;
//  while(i<sentence.length){
//    const token = sentence[i];
//    if(matchToken()
//
//  }
//};

export interface PatternDispatch {
  pattern: PatternMatch;
  action: (tokens: AnnotatedToken[]) => void;
};


export const confidenceBoostPatterns: {[name: string]: PatternDispatch} = {
  varNameNumber: {
    pattern: [
      {type: 'type', tokenType: 'variable'},
      {type: 'type', tokenType: 'number'}
    ],
    action: (tokens: AnnotatedToken[]) => tokens[0].annotation.confidence += 1
  },
  varNameIsNumber: {
    pattern: [
      {type: 'type', tokenType: 'variable'},
      {type: 'text', text: /is/},
      {type: 'type', tokenType: 'number'}
    ],
    action: (tokens: AnnotatedToken[]) => tokens[0].annotation.confidence += 3
  },
  numberUnit: {
    pattern: [
      {type: 'type', tokenType: 'number'},
      {type: 'type', tokenType: 'unit'}
    ],
    action:  (tokens: AnnotatedToken[]) => tokens[1].annotation.confidence += 1
  }
};



export const matchPattern = (sentence: AnnotatedToken[], pattern: PatternMatch): PatternMatchResults[] => {
  let sPos=0;
  let res: PatternMatchResults[] = [];

  while(sPos<sentence.length){
    let mPos=0;
    let matchFailed=false;
    const matchedTokens: AnnotatedToken[] = [];

    while(mPos<pattern.length && !matchFailed){
      const token = sentence[sPos+mPos];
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
        tokens: matchedTokens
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
  if(match.type === 'text' && !match?.text.test(token.text)){ matched = false; }
  if(match.type === 'type' && match.tokenType !== token?.annotation?.type){ matched = false; }
  if(match.type === 'wildcard'){}
  return matched;
}

export const annotateTokens = (sentence: TextSentence) => {
  return tokenize(sentence.text)
                 .map(tagNumber)
                 .map(tagUnit)
                 //.map(t => tagVariable(t, new Set(existing.variables)));
};

export const findImplicitVarDef = (sentence: TextSentence) => {
  let tokens = tokenize(sentence.text)
                 .map(tagNumber)
                 .map(tagUnit)
                 //.map(t => tagVariable(t, new Set(existing.variables)));
  console.log(tokens);
};

