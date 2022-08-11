import { ELEMENT_CODE_LINE, MyAutoformatRule } from '@decipad/editor-types';
import {
  autoformatArrow,
  autoformatPunctuation,
  someNode,
  TEditor,
} from '@udecode/plate';
import { autoformatBlocks } from './autoformatBlocks';
import { autoformatImages } from './autoformatImages';
import { autoformatLinks } from './autoformatLinks';
import { autoformatLists } from './autoformatLists';
import { autoformatMarks } from './autoformatMarks';
import { autoformatBubbles } from './autoformatBubbles';
import { numberBubbles } from './numberBubble';

/** Prevent arrow rules to be applied in codelines,
 * like <= becoming ⇐ */
function disableCodelineFormatting(editor: TEditor) {
  return !someNode(editor, {
    match: { type: ELEMENT_CODE_LINE },
  });
}

const rulesForbiddenInCodeLines = [
  ...autoformatPunctuation,
  ...autoformatArrow,
].map((rule) => ({
  ...rule,
  query: disableCodelineFormatting,
}));

export const autoformatRules = [
  ...autoformatBlocks,
  ...autoformatLists,
  ...autoformatMarks,
  ...autoformatLinks,
  ...autoformatImages,
  ...autoformatBubbles,
  //...numberBubbles,
  ...rulesForbiddenInCodeLines,
] as MyAutoformatRule[];
