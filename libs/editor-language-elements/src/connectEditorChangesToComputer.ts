import { Path } from 'slate';
import { Computer, Program } from '@decipad/computer';
import { MyEditor } from '@decipad/editor-types';
import { fnQueue } from '@decipad/fnqueue';
import { LanguageBlock, ParseError } from './types';
import { elementToLanguageBlock } from './elementToLanguageBlock';

export type BlockLocation = number;
export type BlockId = string;

export const connectEditorChangesToComputer = (
  editor: MyEditor,
  computer: Computer
) => {
  const serializer = fnQueue();
  const cache: Map<BlockId, LanguageBlock | undefined> = new Map();
  let locationMap: Map<BlockLocation, BlockId> = new Map();

  const computeLocationMap = () => {
    locationMap = new Map(
      editor.children.map((block, index) => [index, block.id])
    );
  };

  computeLocationMap();

  const clearLocation = (loc: Path) => {
    if (loc.length) {
      const blockId = locationMap.get(loc[0]);
      if (blockId) {
        cache.delete(blockId);
      }
    }
  };

  const compute = async () => {
    const program: Program = [];
    const parseErrors: ParseError[] = [];

    for (const element of editor.children) {
      if (!('type' in element) || !('id' in element)) {
        continue;
      }

      const { id } = element;
      let blockResult: LanguageBlock | undefined;
      if (cache.has(id)) {
        blockResult = cache.get(id);
      } else {
        // eslint-disable-next-line no-await-in-loop
        blockResult = await elementToLanguageBlock(editor, computer, element);
        cache.set(id, blockResult);
      }

      if (!blockResult) {
        continue;
      }

      program.push(...blockResult.program);
      parseErrors.push(...blockResult.parseErrors);
    }

    computer.pushCompute({ program, parseErrors });
  };

  const { onChange: previousOnChange } = editor;

  const onChange = () => {
    const { operations } = editor;
    for (const op of operations) {
      switch (op.type) {
        case 'insert_node':
          // do nothing
          break;
        case 'insert_text':
        case 'merge_node':
        case 'remove_node':
        case 'remove_text':
        case 'set_node':
        case 'split_node':
          clearLocation(op.path);
          break;
        case 'move_node':
          clearLocation(op.path);
          clearLocation(op.newPath);
      }
    }

    serializer.push(() => compute());

    // prepare for the next change
    computeLocationMap();

    previousOnChange();
  };

  // eslint-disable-next-line no-param-reassign
  editor.onChange = onChange;
};
