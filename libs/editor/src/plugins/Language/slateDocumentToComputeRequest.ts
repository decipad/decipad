import { ELEMENT_CODE_BLOCK, ELEMENT_CODE_LINE } from '@udecode/plate';
import { ComputeRequest, Program, AST } from '@decipad/language';
import {
  getCodeFromBlock,
  SlateNode,
  ImportDataNode,
  getAssignmentBlock,
} from './common';
import {
  ExtractedTable,
  extractTable,
  isInteractiveTable,
} from './extractTable';
import { ELEMENT_IMPORT_DATA } from '../../utils/elementTypes';

export function slateDocumentToComputeRequest(
  slateDoc: SlateNode[]
): ComputeRequest {
  const program: Program = [];

  for (const block of slateDoc) {
    if (block.type === ELEMENT_CODE_BLOCK) {
      // Add each line of a code block as it's own block.
      for (const innerBlock of block.children ?? []) {
        if (innerBlock.type === ELEMENT_CODE_LINE) {
          program.push({
            id: innerBlock.id,
            type: 'unparsed-block',
            source: getCodeFromBlock(innerBlock),
          });
        }
      }
    }

    if (
      block.type === ELEMENT_IMPORT_DATA &&
      (block as ImportDataNode)['data-href']
    ) {
      program.push({
        id: block.id,
        type: 'parsed-block',
        block: getAstFromImportData(block as ImportDataNode),
      });
    }

    if (isInteractiveTable(block)) {
      const tableData = extractTable(block);

      if (tableData != null) {
        program.push({
          id: block.id,
          type: 'parsed-block',
          block: getAstFromInteractiveTable(block.id, tableData),
        });
      }
    }
  }

  return { program };
}

function getAstFromImportData(importData: ImportDataNode): AST.Block {
  return getAssignmentBlock(importData.id, importData['data-varname'], {
    type: 'imported-data',
    args: [importData['data-href'], importData['data-contenttype']],
  });
}

function getAstFromInteractiveTable(
  id: string,
  { name, node }: ExtractedTable
): AST.Block {
  return getAssignmentBlock(id, name, node);
}
