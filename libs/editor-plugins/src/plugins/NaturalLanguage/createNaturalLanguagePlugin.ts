import { Computer } from '@decipad/computer';
import { MyPlatePlugin } from '@decipad/editor-types';
import {findNodePath, getNodeString} from '@udecode/plate';
import { Path } from 'slate';

export interface NaturalLanguagePluginProps {
  //cursorBlockIdRef: MutableRefObject<string | null>;
}

interface TextParagraph {
  path: Path;
  text: string;
};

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
      //computer.getUsedUnits();
      //const paragraphs = editor.children.filter(c => c?.type === 'p')
      //                                  .flatMap(p => ({
      //                                    path: findNodePath(editor, p),
      //                                    text: getNodeString(p)
      //                                  }));
      //const sentences = paragraphs.flatMap(p => splitSentences(p.text).map(s => ({...s, paragraphPath: p.path})));
      //console.log('XXXXXXXXx 1', editor.children);
      //console.log('XXXXXXXXx 2', sentences);
    },
  },
});

