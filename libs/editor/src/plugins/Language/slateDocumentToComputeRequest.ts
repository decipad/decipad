import { ComputeRequest, Program, AST } from '@decipad/language';
import {
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  ELEMENT_FETCH,
  ELEMENT_PLOT,
  Editor,
  FetchElement,
} from '@decipad/editor-types';
import { getCodeFromBlock, getAssignmentBlock, getRefBlock } from './common';
import {
  ExtractedTable,
  extractTable,
  isInteractiveTable,
} from './extractTable';

export function slateDocumentToComputeRequest(
  slateDoc: Editor['children']
): ComputeRequest {
  const program: Program = [];

  for (const block of slateDoc) {
    if (block.type === ELEMENT_CODE_BLOCK) {
      // Add each line of a code block as its own block.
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

    if (block.type === ELEMENT_FETCH && block['data-href']) {
      program.push({
        id: block.id,
        type: 'parsed-block',
        block: getAstFromFetchData(block),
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

    if (block.type === ELEMENT_PLOT && block.sourceVarName) {
      program.push({
        id: block.id,
        type: 'parsed-block',
        block: getAstFromVarName(block.id, block.sourceVarName),
      });
    }
  }

  return { program };
}

function getAstFromFetchData(fetchData: FetchElement): AST.Block {
  return getAssignmentBlock(fetchData.id, fetchData['data-varname'], {
    type: 'fetch-data',
    args: [fetchData['data-href'], fetchData['data-contenttype']],
  });
}

function getAstFromInteractiveTable(
  id: string,
  { name, node }: ExtractedTable
): AST.Block {
  return getAssignmentBlock(id, name, node);
}

function getAstFromVarName(id: string, sourceVarName: string): AST.Block {
  return getRefBlock(id, sourceVarName);
}
