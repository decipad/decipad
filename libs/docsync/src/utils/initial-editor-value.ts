import { ELEMENT_H1, ELEMENT_PARAGRAPH } from '@udecode/plate';
import { toSync } from './to-sync';
import { SharedType } from '../types';

export function live(): SharedType {
  return toSync([
    {
      id: '6d1c2bbb-e354-4e73-83d4-77494a43327e',
      type: ELEMENT_H1,
      children: [{ text: '' }],
    },
    {
      id: '000000000000000000000',
      type: ELEMENT_PARAGRAPH,
      children: [{ text: '' }],
    },
  ]) as SharedType;
}
