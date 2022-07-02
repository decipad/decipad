import { annotateTokens, boostConfidence, TokenizedSentence, Computer, confidenceBoostPatterns, findImplicitVarDef, splitSentences, varDefPatterns, VarDef } from '@decipad/computer';
import { MyDecorate, MyDecorateEntry, MyEditor, MyElementEntry, MyPlatePlugin } from '@decipad/editor-types';
import {findNodePath, getNodeString, TRange} from '@udecode/plate';

export interface NaturalLanguagePluginProps {
  //cursorBlockIdRef: MutableRefObject<string | null>;
}

//export const decorateImplicitVarDefs =
//  (defs: VarDef[]): MyDecorate =>
//  (): MyDecorateEntry => {
//    const decorate = (entry: MyElementEntry): Range[] => {
//      const decorations: TRange[] = defs.flatMap(d => {
//        return {
//          anchor: d.name.offset,
//          focus: d.name.offset + d.name.length,
//        };
//      });
//      return decorations;
//    };
//
//    return decorate as MyDecorateEntry;
//  };


export const createNaturalLanguagePlugin = (computer: Computer): MyPlatePlugin => {
  let defs: VarDef[] = [];
  return {
    key: 'NATURAL_LANGUAGE_PLUGIN',
    decorate: () => {console.log('XXXXXXXXXXX decorate', defs); return () => ([])},
    handlers: {
      onChange: (editor) => () => {
        const paragraphs = editor.children.filter(c => c?.type === 'p')
                                          .flatMap(p => ({
                                            path: findNodePath(editor, p),
                                            text: getNodeString(p)
                                          }));
        const sentences = paragraphs.flatMap(p => splitSentences(p.text).map(s => ({paragraphPath: p.path!, ...s})));
        console.log('XXXXXXXXXXx', {sentences})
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
        defs = tokenizedSents.flatMap(s => findImplicitVarDef(s, varDefPatterns));
        console.log(defs);
      },
    },
  };
};


