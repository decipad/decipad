import {
  annotateTokens,
  boostConfidence,
  TokenizedSentence,
  Computer,
  confidenceBoostPatterns,
  findImplicitVarDef,
  splitSentences,
  varDefPatterns,
} from '@decipad/computer';
import { DECORATE_INLINE_NUMBER, InlineNumberDecoration, MyPlatePlugin } from '@decipad/editor-types';
import { getNodeString, isBlock } from '@udecode/plate';
import { BaseRange } from 'slate';

export interface NaturalLanguagePluginProps {
  //cursorBlockIdRef: MutableRefObject<string | null>;
}

export interface InlineNumberRange extends BaseRange {
  decorate_inline_number: InlineNumberDecoration
}

export const createNaturalLanguagePlugin = (
  computer: Computer
): MyPlatePlugin => ({
  key: 'number',
  decorate(editor) {
    return ([node, path]) => {
      if (
        !(isBlock(editor, node) && node.type === 'p') ||
        getNodeString(node).length < 10
      ) {
        return;
      }

      path = [...path, 0]

      const sentences = splitSentences(getNodeString(node)).map((s) => ({
        paragraphPath: path,
        ...s,
      }));
      const tokenizedSents: TokenizedSentence[] = [];
      for (const s of sentences) {
        const tokens = annotateTokens(s, computer.getUsedUnits());
        tokenizedSents.push(tokens);
        boostConfidence(tokens, confidenceBoostPatterns);
      }

      const defs: InlineNumberRange[] = tokenizedSents
        .flatMap((s) => findImplicitVarDef(s, varDefPatterns))
        .flatMap((value) => {
          if (value.type === 'varDef') {
            const { start, end } = value
            const anchorFocus = {anchor: {
              offset: start.offset,
              path,
            },
            focus: {
              offset: end.offset + end.length,
              path,
            }};
            const range: InlineNumberRange = {
              ...anchorFocus,
              [DECORATE_INLINE_NUMBER]: {...value, ...anchorFocus, path},
            };
            return [range];
          } else {
            return [];
          }
        });

      return defs;
    };
  },
});
