import { getNodeString } from '../utils/getNodeString';
import type { Verbalizer } from './types';
import type { MyNode } from '../../../editor-types/src';

export const nodeStringVerbalizer: Verbalizer = (element, verbalizeOneNode) =>
  (verbalizeOneNode || getNodeString)(element as unknown as MyNode);
