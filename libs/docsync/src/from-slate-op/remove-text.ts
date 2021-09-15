import { getDefined } from '@decipad/utils';
import { getTarget } from '../utils/path';
import { getText } from '../utils/get-text';
import {
  ExtendedSlateRemoveTextOperation,
  SharedType,
  SyncElement,
} from '../types';

export function removeText(
  doc: SharedType,
  op: ExtendedSlateRemoveTextOperation
): SharedType {
  const node = getTarget(doc, op.path) as SyncElement;
  const nodeText = getDefined(getText(node), 'node should be a text node');
  nodeText.delete(op.offset, op.text.length);
  return doc;
}
