import { annotateTokens, boostConfidence, Computer, confidenceBoostPatterns, findImplicitVarDef, splitSentences } from '@decipad/computer';
import { MyPlatePlugin } from '@decipad/editor-types';
import {findNodePath, getNodeString} from '@udecode/plate';

export interface NaturalLanguagePluginProps {
  //cursorBlockIdRef: MutableRefObject<string | null>;
}

export const createNaturalLanguagePlugin = (computer: Computer): MyPlatePlugin => ({
  key: 'NATURAL_LANGUAGE_PLUGIN',
  handlers: {
    onChange: (editor) => () => {
      console.log('XXXXXXX computer', computer)
      const paragraphs = editor.children.filter(c => c?.type === 'p')
                                        .flatMap(p => {
                                          console.log('XXXXXXXXX editor', editor)
                                          console.log('XXXXXXXXXXX p', p)
                                          console.log('XXXXXXXXXXX names', computer.getNamesDefinedBefore([p.id, 0], false));
                                          return {
                                            path: findNodePath(editor, p),
                                            text: getNodeString(p)
                                          };
                                        });
      const sentences = paragraphs.flatMap(p => splitSentences(p.text).map(s => ({paragraphPath: p.path!, ...s})));
      //console.log('XXXXXXXXx 1', editor.children);
      //console.log('XXXXXXXXx 2', sentences);
      console.log('XXXXXXXXx 3', computer.getUsedUnits());
      for(const s of sentences){
        const tokens = annotateTokens(s);
        boostConfidence(tokens, confidenceBoostPatterns);
      }
      console.log('XXXXXXXXX sentences', sentences.map(s => findImplicitVarDef(s)))
    },
  },
});


