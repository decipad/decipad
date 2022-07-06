import { annotateTokens, boostConfidence, AnnotatedSentence, Computer, confidenceBoostPatterns, findImplicitVarDef, splitSentences, varDefPatterns, VarDef } from '@decipad/computer';
import { MyPlatePlugin, ParagraphElement, useTEditorState } from '@decipad/editor-types';
import {ELEMENT_PARAGRAPH, findNodePath, getNodeString } from '@udecode/plate';
import { DECORATE_INLINE_NUMBER } from '@decipad/editor-types';

export const createNaturalLanguagePlugin = (computer: Computer): MyPlatePlugin => {
  let annotatedSents: AnnotatedSentence[] = [];
  let parElems: ParagraphElement[] = [];
  return {
    key: 'NATURAL_LANGUAGE_PLUGIN',
    decorate: () =>  () => {
      const editor = useTEditorState();
      const paragraphs = parElems.flatMap(p => {
                           const path = findNodePath(editor, p);
                           return path ? {
                             path, 
                             text: getNodeString(p)
                           } : [];
                         });
      const sentences = paragraphs.flatMap(p => splitSentences(p.text).map(s => ({paragraphPath: p.path!, ...s})));
      annotatedSents = [];
      for(const s of sentences){
        const as = annotateTokens(s, computer.getUsedUnits());
        annotatedSents.push(as);
        boostConfidence(as, confidenceBoostPatterns);
      }
      defs = annotatedSents.flatMap(s => findImplicitVarDef(s, varDefPatterns));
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
        parElems = editor.children.filter(c => c?.type === ELEMENT_PARAGRAPH) as ParagraphElement[];
      },
    },
  };
};


