import {
  TNodeOperation,
  TSetNodeOperation,
  TTextOperation,
} from '@udecode/plate';
import { Operation, Path } from 'slate';

const structuralOperationTypes = new Set<Operation['type']>([
  'insert_node',
  'merge_node',
  'move_node',
  'remove_node',
  'split_node',
]);

const isStructuralChange = (op: Operation): op is TNodeOperation =>
  structuralOperationTypes.has(op.type);

const contentOperationTypes = new Set<Operation['type']>([
  'insert_text',
  'remove_text',
  'set_node',
]);

const isContentChange = (
  op: Operation
): op is TTextOperation | TSetNodeOperation =>
  contentOperationTypes.has(op.type);

export const isPathAffected = (elPath: Path, op: Operation): boolean => {
  if (isStructuralChange(op)) {
    const { path } = op;
    return (
      Path.isCommon(elPath, path) ||
      Path.isAncestor(path, elPath) ||
      Path.isBefore(path.slice(0, elPath.length), elPath)
    );
  }

  if (isContentChange(op)) {
    return Path.isCommon(elPath, op.path);
  }
  return false;
};
