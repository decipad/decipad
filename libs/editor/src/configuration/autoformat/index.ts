import { ELEMENT_CODE_LINE, MyAutoformatRule } from '@decipad/editor-types';
import {
  autoformatArrow,
  autoformatLegal,
  autoformatLegalHtml,
  autoformatMath,
  autoformatPunctuation,
  autoformatSmartQuotes,
  someNode,
  TEditor,
} from '@udecode/plate';
import { autoformatBlocks } from './autoformatBlocks';
import { autoformatImages } from './autoformatImages';
import { autoformatLinks } from './autoformatLinks';
import { autoformatLists } from './autoformatLists';
import { autoformatMarks } from './autoformatMarks';

//
// Prevent arrow rules to be applied in codelines, like <= becoming ⇐
//
function disableCodelineFormatting(editor: TEditor) {
  return !someNode(editor, {
    match: { type: ELEMENT_CODE_LINE },
  });
}

[
  autoformatArrow,
  autoformatPunctuation,
  autoformatLegal,
  autoformatSmartQuotes,
  autoformatLegalHtml,
  autoformatMath,
].forEach((ruleSet) =>
  ruleSet.forEach((rule) => {
    // eslint-disable-next-line no-param-reassign
    rule.query = disableCodelineFormatting;
  })
);

export const autoformatRules = [
  ...autoformatBlocks,
  ...autoformatLists,
  ...autoformatMarks,
  ...autoformatLinks,
  ...autoformatImages,
  ...autoformatMath,
  ...autoformatPunctuation,
  ...autoformatSmartQuotes,
  ...autoformatLegal,
  ...autoformatLegalHtml,
  ...autoformatArrow,
] as MyAutoformatRule[];
