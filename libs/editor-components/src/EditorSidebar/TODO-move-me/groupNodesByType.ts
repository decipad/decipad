import { MyNode } from '@decipad/editor-types';
import { isElement } from '@udecode/plate-common';
import { GroupedNodes } from './types';
import { groupBy } from 'lodash';

export const groupNodesByType = (nodes: MyNode[]): GroupedNodes =>
  groupBy(nodes, (node) => (isElement(node) ? node.type : 'text')) as any;
