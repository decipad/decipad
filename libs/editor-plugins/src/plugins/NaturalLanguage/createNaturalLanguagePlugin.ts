import { annotateTokens, boostConfidence, AnnotatedSentence, Computer, confidenceBoostPatterns, findImplicitVarDef, splitSentences, varDefPatterns, VarDef } from '@decipad/computer';
import { MyPlatePlugin } from '@decipad/editor-types';
import {findNodePath, getNodeString } from '@udecode/plate';
import { DECORATE_INLINE_NUMBER } from '@decipad/editor-types';

export const createNaturalLanguagePlugin = (computer: Computer): MyPlatePlugin => {
  let defs: VarDef[] = [];
  let annotatedSents: AnnotatedSentence[] = [];
  return {
    key: 'NATURAL_LANGUAGE_PLUGIN',
    decorate: () =>  () => {
      const decorations = annotatedSents.flatMap(as => as.tokens.flatMap(t => {
        if(!t.annotation){ return []; }
        return {
          anchor: {path: as.paragraphPath, offset: as.offset+t.offset},
          focus: {path: as.paragraphPath, offset: as.offset+t.offset+t.length},
          [DECORATE_INLINE_NUMBER]: true
        };
      }));
      return decorations;
    },
    handlers: {
      onChange: (editor) => () => {
        const paragraphs = editor.children.filter(c => c?.type === 'p')
                                          .flatMap(p => ({
                                            path: findNodePath(editor, p),
                                            text: getNodeString(p)
                                          }));
        const sentences = paragraphs.flatMap(p => splitSentences(p.text).map(s => ({paragraphPath: p.path!, ...s})));
        annotatedSents = [];
        for(const s of sentences){
          const as = annotateTokens(s, computer.getUsedUnits());
          annotatedSents.push(as);
          boostConfidence(as, confidenceBoostPatterns);
        }
        //console.log(tokenizedSents.forEach(s => {
        //  console.log('Sentence:');
        //  s.filter(t => !!t.annotation)
        //   .forEach(t => console.log(`\t[${t.annotation.type}] '${t.text}' (confidence: ${t.annotation.confidence})`));
        //}));
        defs = annotatedSents.flatMap(s => findImplicitVarDef(s, varDefPatterns));
      },
    },
  };
};


