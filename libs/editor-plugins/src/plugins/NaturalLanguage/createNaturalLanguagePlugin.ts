import { annotateTokens, boostConfidence, TokenizedSentence, Computer, confidenceBoostPatterns, findImplicitVarDef, splitSentences, varDefPatterns } from '@decipad/computer';
import { MyPlatePlugin } from '@decipad/editor-types';
import {findNodePath, getNodeString} from '@udecode/plate';

export interface NaturalLanguagePluginProps {
  //cursorBlockIdRef: MutableRefObject<string | null>;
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
      const sentences = paragraphs.flatMap(p => splitSentences(p.text).map(s => ({paragraphPath: p.path!, ...s})));
      const tokenizedSents: TokenizedSentence[] = [];
      for(const s of sentences){
        const tokens = annotateTokens(s, computer.getUsedUnits());
        tokenizedSents.push(tokens);
        boostConfidence(tokens, confidenceBoostPatterns);
      }
      //console.log(tokenizedSents.forEach(s => {
      //  console.log('Sentence:');
      //  s.filter(t => !!t.annotation)
      //   .forEach(t => console.log(`\t[${t.annotation.type}] '${t.text}' (confidence: ${t.annotation.confidence})`));
      //}));
      const defs = tokenizedSents.map(s => findImplicitVarDef(s, varDefPatterns))
                                 .filter(d => !!d.length);
      console.log(defs);
    },
  },
});


