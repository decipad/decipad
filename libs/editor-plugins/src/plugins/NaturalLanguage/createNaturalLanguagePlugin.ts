import { Computer, splitSentences, TextRange } from '@decipad/computer';
import { MyPlatePlugin } from '@decipad/editor-types';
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

export const createNaturalLanguagePlugin = (computer: Computer): MyPlatePlugin => ({
  key: 'NATURAL_LANGUAGE_PLUGIN',
  handlers: {
    onChange: (editor) => () => {
      const paragraphs = editor.children.filter(c => c?.type === 'p')
                                        .flatMap(p => ({
                                          path: findNodePath(editor, p),
                                          text: getNodeString(p)
                                        }));
      const sentences = paragraphs.flatMap(p => splitSentences(p.text).map(s => ({paragraphPath: p.path, ...s})));
      //console.log('XXXXXXXXx 1', editor.children);
      //console.log('XXXXXXXXx 2', sentences);
      //console.log('XXXXXXXXx 3', computer.getUsedUnits());
      console.log(sentences.map(s => findImplicitVarDef(s)))
    },
  },
});

export const tagNumber = (token: TextRange) => {
  return /\d/.test(token.text) ? {...token, type: 'number'} : token;
}
export const tagUnit = (token: TextRange) => {
  return parseUnit(token.text).known ? {...token, type: 'unit'} : token;
}
export const tagVariable = (token: TextRange, variables: Set<string>) => {
  return token.text in variables ? {...token, type: 'variable'} : token;
}


export const findImplicitVarDef = (sentence: TextSentence) => {
  let tokens = tokenize(sentence.text)
                 .map(tagNumber)
                 .map(tagUnit)
                 //.map(t => tagVariable(t, new Set(existing.variables)));
  console.log(tokens);
};



type TokenMatch = {text: RegExp} | {type: 'number' | 'unit' | 'variable'} | { wildcard: true};
type VarDefPattern = TokenMatch[];
