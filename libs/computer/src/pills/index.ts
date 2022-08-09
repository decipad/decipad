import { astNode } from '@decipad/language';
import { ParseRet } from '../computer/parse';
import type { IdentifiedBlock, InBlockResult } from '../types';

export const getPillName = (blockId: string): string => {
  // simplify the block ID to a valid identifier
  return `pill_${blockId.replace(/[^a-zA-Z0-9]/g, '_')}`;
};

export const getPillSymbol = (blockId: string): string => {
  return `var:${getPillName(blockId)}`;
};

export function shouldExposeAsPill(result: InBlockResult) {
  return result.type.kind !== 'nothing' && result.type.kind !== 'function';
}

export function addPillAssignments(blocks: ParseRet[]): ParseRet[] {
  return blocks;
  return blocks.flatMap((block): ParseRet[] => {
    if (block.type === 'identified-block') {
      return [
        block,
        {
          type: 'identified-block',
          id: block.id,
          source: `${getPillName(block.id)} = previous`,
          block: {
            type: 'block',
            id: `${getPillName(block.id)}`,
            args: [
              astNode(
                'assign',
                astNode('def', getPillName(block.id)),
                astNode('ref', 'previous')
              ),
            ],
          },
        } as IdentifiedBlock,
      ];
    }
    return [block];
  });
}
