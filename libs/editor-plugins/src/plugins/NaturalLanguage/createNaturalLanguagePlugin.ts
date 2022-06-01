import { Computer, splitSentences, TextRange } from '@decipad/computer';
import { MyPlatePlugin } from '@decipad/editor-types';
import { Unit } from '@decipad/language';
import {findNodePath, getNodeString} from '@udecode/plate';
import { tokenize } from 'libs/computer/src/natural-language';
import { parseUnit } from 'libs/language/src/units';
import { Path } from 'slate';

export interface NaturalLanguagePluginProps {
  //cursorBlockIdRef: MutableRefObject<string | null>;
}
interface TextSentence {
  paragraphPath: Path,
  offset: number;
  length: number;
  text: string;
}
interface BaseAnnotation {
  type: string;
  confidence: number;
}
interface UnitAnnotation extends BaseAnnotation {
  type: 'unit';
  unit: Unit
}
interface NumberAnnotation extends BaseAnnotation {
  type: 'number';
  value?: number;
}
interface VariableAnnotation extends BaseAnnotation {
  type: 'variable'
};

type TokenAnnotation = UnitAnnotation | VariableAnnotation | NumberAnnotation;

interface AnnotatedToken extends TextRange {
  annotation: TokenAnnotation
};

export const createNaturalLanguagePlugin = (computer: Computer): MyPlatePlugin => ({
  key: 'NATURAL_LANGUAGE_PLUGIN',
  handlers: {
    onChange: (editor) => () => {
      const paragraphs = editor.children.filter(c => c?.type === 'p')
                                        .flatMap(p => ({
                                          path: findNodePath(editor, p),
                                          text: getNodeString(p)
                                        }));
      const sentences = paragraphs.flatMap(p => splitSentences(p.text).map(s => ({paragraphPath: p.path!, ...s})));
      //console.log('XXXXXXXXx 1', editor.children);
      //console.log('XXXXXXXXx 2', sentences);
      //console.log('XXXXXXXXx 3', computer.getUsedUnits());
      for(const s of sentences){
        const tokens = annotateTokens(s);
        boostConfidence(tokens, confidenceBoostPatterns);
      }
      console.log(sentences.map(s => findImplicitVarDef(s)))
    },
  },
});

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
  return token.text in variables ? {...token, type: 'variable'} : token;
}

interface PatternMatchResults {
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

interface PatternDispatch {
  pattern: PatternMatch;
  action: (tokens: AnnotatedToken[]) => void;
};


const confidenceBoostPatterns: {[name: string]: PatternDispatch} = {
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
interface TextMatch extends BaseMatch {
  type: 'text';
  text: RegExp;
};
interface TypeMatch extends BaseMatch {
  type: 'type';
  tokenType: 'unit' | 'number' | 'variable';
};
interface WildcardMatch extends BaseMatch {
  type: 'wildcard';
};

type TokenMatch = TextMatch | TypeMatch | WildcardMatch;

type PatternMatch = TokenMatch[];

const tokenMatches = (token: AnnotatedToken, match: TokenMatch) => {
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


