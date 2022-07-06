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
  annotation: TokenAnnotation
};

export const boostConfidence = ({tokens}: {tokens: AnnotatedToken[]}, dispatch: {[name: string]: AnnotationPatternDispatch}) => {
  for(const [, {pattern, action}] of Object.entries(dispatch)){
    const matches = matchPattern(tokens, pattern);
    if(matches.length){
      for(const m of matches){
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

export interface AnnotationPatternDispatch {
  pattern: PatternMatch;
  action: (tokens: AnnotatedToken[]) => AnnotatedToken[];
};
export interface VarDefPatternDispatch {
  pattern: PatternMatch;
  action: (tokens: AnnotatedToken[]) => VarDef;
};


export const confidenceBoostPatterns: {[name: string]: AnnotationPatternDispatch} = {
  varNameNumber: {
    pattern: [
      {type: 'type', tokenType: 'variable'},
      {type: 'type', tokenType: 'number'}
    ],
    action: (tokens: AnnotatedToken[]) => {
      tokens[0].annotation.confidence += 1;
      return tokens;
    }
  },
  varNameIsNumber: {
    pattern: [
      {type: 'type', tokenType: 'variable'},
      {type: 'text', text: /is/},
      {type: 'type', tokenType: 'number'}
    ],
    action: (tokens: AnnotatedToken[]) => {
      tokens[0].annotation.confidence += 3;
      return tokens;
    }
  },
  numberUnit: {
    pattern: [
      {type: 'type', tokenType: 'number'},
      {type: 'type', tokenType: 'unit'}
    ],
    action:  (tokens: AnnotatedToken[]) => {
      tokens[1].annotation.confidence += 1;
      return tokens;
    }
  }
};



export const matchPattern = (sentence: AnnotatedToken[], pattern: PatternMatch): PatternMatchResults[] => {
  let sPos=0;
  let res: PatternMatchResults[] = [];

  while(sPos<sentence.length){
    let mPos=0;
    let matchFailed=false;
    const matchedTokens: AnnotatedToken[] = [];

    while(mPos<pattern.length && !matchFailed && (sPos+mPos)<sentence.length){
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
  if(match.type === 'text' && !match?.text.test(token.text)){ return false; }
  if(match.type === 'type' && match.tokenType !== token?.annotation?.type){ return false; }
  if(match.type === 'wildcard'){}
  return matched;
}

export const annotateTokens = (sentence: TextSentence, usedUnits: Set<string>) => {
  const tokens = tokenize(sentence.text)
                 .map(t => ({
                   offset: t.offset + sentence.offset,
                   length: t.length,
                   text: t.text
                 }))
                 .map(tagNumber)
                 .map(t=> tagUnit(t, usedUnits));
                 //.map(t => tagVariable(t, new Set(existing.variables)));
  return {...sentence, tokens};
};

export const varDefPatterns: {[name: string]: VarDefPatternDispatch} = {
  varNameIsNumberUnit: {
    pattern: [
      {type: 'wildcard'},
      {type: 'text', text: /was|is|of/},
      {type: 'type', tokenType: 'number'},
      {type: 'type', tokenType: 'unit'}
    ],
    action: (tokens: AnnotatedToken[]) => ({
      type: 'varDef',
      varType: 'number',
      name: {
        text: tokens[0].text,
        offset: tokens[0].offset,
        length: tokens[0].length
      },
      number: {
        text: tokens[2].text,
        offset: tokens[2].offset,
        length: tokens[2].length
      },
      unit:{
        text: tokens[3].text,
        offset: tokens[3].offset,
        length: tokens[3].length
      } 
    })
  },
  varNameIsBetweenNumbers: {
    pattern: [
      {type: 'wildcard'},
      {type: 'text', text: /is/},
      {type: 'text', text: /between|from/},
      {type: 'type', tokenType: 'number'},
      {type: 'text', text: /and|to/},
      {type: 'type', tokenType: 'number'},
      {type: 'type', tokenType: 'unit'}
    ],
    action: (tokens: AnnotatedToken[]) => ({
      type: 'varDef',
      varType: 'numberRange',
      name: {
        text: tokens[0].text,
        offset: tokens[0].offset,
        length: tokens[0].length,
      },
      lowerLimit: {
        text: tokens[3].text,
        offset: tokens[3].offset,
        length: tokens[3].length,
      },
      upperLimit: {
        text: tokens[5].text,
        offset: tokens[5].offset,
        length: tokens[5].length,
      },
      unit: {
        text: tokens[6].text,
        offset: tokens[6].offset,
        length: tokens[6].length,
      },
    }),
  },
  numberUnitOfVariable: {
    pattern: [
      {type: 'type', tokenType: 'number'},
      {type: 'type', tokenType: 'unit'},
      {type: 'text', text: /of/},
      {type: 'wildcard'},
    ],
    action: (tokens: AnnotatedToken[]) => ({
      type: 'varDef',
      varType: 'number',
      name: {
        text: tokens[3].text,
        offset: tokens[3].offset,
        length: tokens[3].length
      },
      number: {
        text: tokens[0].text,
        offset: tokens[0].offset,
        length: tokens[0].length
      },
      unit:{
        text: tokens[1].text,
        offset: tokens[1].offset,
        length: tokens[1].length
      } 
    })
  },
};

interface BaseVarDef {
  type: 'varDef',
  varType: 'number' | 'numberRange',
  name: {
    text: string,
    offset: number,
    length: number
  },
  unit: {
    text: string,
    offset: number,
    length: number
  }
};
interface NumberVarDef extends BaseVarDef {
  varType: 'number',
  number: {
    text: string,
    offset: number,
    length: number
  } 
};
interface NumberRangeVarDef extends BaseVarDef {
  varType: 'numberRange',
  lowerLimit: {
    text: string,
    offset: number,
    length: number
  },
  upperLimit: {
    text: string,
    offset: number,
    length: number
  }
};
export type VarDef = NumberVarDef | NumberRangeVarDef;


export const findImplicitVarDef = ({tokens}: {tokens: AnnotatedToken[]}, dispatch: {[name: string]: VarDefPatternDispatch}): VarDef[] => {
  let res = [];
  for(const [_, {pattern, action}] of Object.entries(dispatch)){
    const matches = matchPattern(tokens, pattern);
    if(matches.length){
      for(const m of matches){
        res.push(action(m.tokens));
      }
    }
  }
  return res;
};


