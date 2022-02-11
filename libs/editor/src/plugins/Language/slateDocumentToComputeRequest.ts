import { ComputeRequest, Program, AST } from '@decipad/language';
import {
  getCodeFromBlock,
  SlateNode,
  FetchDataNode,
  getAssignmentBlock,
} from './common';
import { extractTable, isInteractiveTable } from './extractTable';
import {
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  ELEMENT_FETCH,
} from '../../elements';
import { extractInput, isInteractiveInput } from './extractInput';
import { extractInputSlider, isInteractiveInputSlider } from './extractSlider';

export function slateDocumentToComputeRequest(
  slateDoc: SlateNode[]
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

    if (block.type === ELEMENT_FETCH && (block as FetchDataNode)['data-href']) {
      program.push({
        id: block.id,
        type: 'parsed-block',
        block: getAstFromFetchData(block as FetchDataNode),
      });
    }

    if (isInteractiveTable(block)) {
      const tableData = extractTable(block);

      if (tableData != null) {
        program.push({
          id: block.id,
          type: 'parsed-block',
          block: getAstFromSlateElement(block.id, tableData),
        });
      }
    }

    if (isInteractiveInput(block)) {
      const inputData = extractInput(block);

      if (inputData != null) {
        program.push({
          id: block.id,
          type: 'parsed-block',
          block: getAstFromSlateElement(block.id, inputData),
        });
      }
    }

    if (isInteractiveInputSlider(block)) {
      const inputData = extractInputSlider(block);

      if (inputData != null) {
        program.push({
          id: block.id,
          type: 'parsed-block',
          block: getAstFromSlateElement(block.id, inputData),
        });
      }
    }
  }

  return { program };
}

function getAstFromFetchData(fetchData: FetchDataNode): AST.Block {
  return getAssignmentBlock(fetchData.id, fetchData['data-varname'], {
    type: 'fetch-data',
    args: [fetchData['data-href'], fetchData['data-contenttype']],
  });
}

function getAstFromSlateElement(
  id: string,
  { name, node }: { name: string; node: AST.Expression }
): AST.Block {
  return getAssignmentBlock(id, name, node);
}
