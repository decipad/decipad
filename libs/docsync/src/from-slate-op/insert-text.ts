import { getDefined } from '@decipad/utils';
import { getTarget } from '../utils/path';
import { getText } from '../utils/get-text';
import {
  ExtendedSlateInsertTextOperation,
  SharedType,
  SyncElement,
} from '../types';

export function insertText(
  doc: SharedType,
  op: ExtendedSlateInsertTextOperation
): SharedType {
  const node = getTarget(doc, op.path) as SyncElement;
  const nodeText = getDefined(
    getText(node),
    'cannot insert text in non-text node'
  );
  nodeText.insert(op.offset, op.text);

  return doc;
}
