import {
  annotateTokens,
  boostConfidence,
  Computer,
  confidenceBoostPatterns,
  splitSentences,
  varDefPatterns,
  findInlineVariables,
  InlineVariable,
  AnnotatedSentence,
} from '@decipad/computer';
import {
  MyPlatePlugin,
  ParagraphElement,
  useTEditorState,
} from '@decipad/editor-types';
import { ELEMENT_PARAGRAPH, findNodePath, getNodeString } from '@udecode/plate';
import {
  DECORATE_INLINE_VARIABLE,
} from '@decipad/editor-types';

export const createNaturalLanguagePlugin = (
  computer: Computer
): MyPlatePlugin => {
  let inlineVars: InlineVariable[] = [];
  let parElems: ParagraphElement[] = [];
  return {
    key: 'NATURAL_LANGUAGE_PLUGIN',
    decorate: () => () => {
      const editor = useTEditorState();
      const paragraphs = parElems.flatMap((p) => {
        const path = findNodePath(editor, p);
        return path
          ? {
              path,
              text: getNodeString(p),
            }
          : [];
      });
      const sentences = paragraphs.flatMap((p) =>
        splitSentences(p.text).map((s) => ({ paragraphPath: p.path!, ...s }))
      );
      let annotatedSents: AnnotatedSentence[] = [];
      for (const s of sentences) {
        const as = annotateTokens(s, computer.getUsedUnits());
        annotatedSents.push(as);
        boostConfidence(as, confidenceBoostPatterns);
      }
      console.log('XXXXXXXXXXXXxx', {annotatedSents})
      inlineVars = annotatedSents.flatMap((s) =>
        findInlineVariables(s, varDefPatterns)
      ).slice(0,1);
      console.log('XXXXXXXXXXXXxx', {inlineVars})
      const decorations = inlineVars.flatMap((iv) => {
        let res = [];
        if (iv.name) {
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.name.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.name.offset + iv.name.length,
            },
            type: 'name',
            [DECORATE_INLINE_VARIABLE]: true,
          });
        }
        if (iv.unit) {
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.unit.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.unit.offset + iv.unit.length,
            },
            type: 'unit',
            [DECORATE_INLINE_VARIABLE]: true,
          });
        }
        if (iv.varType === 'number') {
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.number.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.number.offset + iv.number.length,
            },
            type: 'number',
            [DECORATE_INLINE_VARIABLE]: true,
          });
        }
        if (iv.varType === 'numberRange') {
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.lowerLimit.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.lowerLimit.offset + iv.lowerLimit.length,
            },
            type: 'lowerLimit',
            [DECORATE_INLINE_VARIABLE]: true,
          });
          res.push({
            anchor: { path: iv.paragraphPath, offset: iv.upperLimit.offset },
            focus: {
              path: iv.paragraphPath,
              offset: iv.upperLimit.offset + iv.upperLimit.length,
            },
            type: 'upperLimit',
            [DECORATE_INLINE_VARIABLE]: true,
          });
        }
        return res;
      });
      console.log('XXXXXXXXXXXXxx', {decorations})
      //const decorations = annotatedSents.flatMap(as => as.tokens.flatMap(t => {
      //  if(!t.annotation){ return []; }
      //  const type = t.annotation.type === 'number' ? DECORATE_INLINE_NUMBER : DECORATE_INLINE_UNIT;
      //  return {
      //    anchor: {path: as.paragraphPath, offset: as.offset+t.offset},
      //    focus: {path: as.paragraphPath, offset: as.offset+t.offset+t.length},
      //    [DECORATE_INLINE_NUMBER]: true
      //  };
      //}));
      return decorations;
    },
    handlers: {
      onChange: (editor) => () => {
        parElems = editor.children.filter(
          (c) => c?.type === ELEMENT_PARAGRAPH
        ) as ParagraphElement[];
      },
    },
  };
};
