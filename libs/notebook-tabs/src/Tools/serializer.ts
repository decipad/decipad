import type { Computer } from '@decipad/computer-interfaces';
import type { EditorController } from '../EditorController';
import { formatResultPreview } from '@decipad/format';
import { verbalizeDoc } from '@decipad/doc-verbalizer';
import { ELEMENT_PARAGRAPH } from '@udecode/plate-paragraph';
import {
  ELEMENT_CAPTION,
  ELEMENT_H2,
  ELEMENT_H3,
  ELEMENT_LI,
  ELEMENT_OL,
  ELEMENT_TITLE,
  ELEMENT_UL,
} from '@decipad/editor-types';

export type Serializer = {
  getVariables: () => Array<string>;
  getTextBlocks: () => Array<string>;
  getFullDoc: () => Array<string>;
};

export const createSerializer = (
  computer: Computer,
  controller: EditorController
): Serializer => {
  return {
    getVariables() {
      const variables = computer.results$.get();
      return Object.entries(variables.blockResults)
        .map(([blockId, result]) => {
          const varName = computer.getSymbolDefinedInBlock(blockId);
          if (varName == null || result.result == null) {
            return undefined;
          }

          return `${varName} = ${formatResultPreview(result.result, {
            quoteStrings: true,
          })}`;
        })
        .filter((v): v is string => v != null);
    },
    getTextBlocks() {
      return verbalizeDoc(
        controller,
        computer,
        new Set([
          ELEMENT_PARAGRAPH,
          ELEMENT_TITLE,
          ELEMENT_CAPTION,
          ELEMENT_H2,
          ELEMENT_H3,
          ELEMENT_LI,
          ELEMENT_UL,
          ELEMENT_OL,
        ])
      ).verbalized.map((v) => v.verbalized);
    },
    getFullDoc() {
      return verbalizeDoc(controller, computer).verbalized.map(
        (v) => v.verbalized
      );
    },
  };
};
