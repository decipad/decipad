import { ELEMENT_LAYOUT, ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import { expect, describe, it } from 'vitest';
import { groupNodesByType } from './groupNodesByType';

describe('groupNodesByType', () => {
  const nodes = [
    { type: ELEMENT_PARAGRAPH, id: 'p1', children: [] },
    { type: ELEMENT_LAYOUT, id: 'l', children: [] },
    { type: ELEMENT_PARAGRAPH, id: 'p2', children: [] },
    { text: 'hello' },
  ] as any;

  it('groups nodes by type', () => {
    expect(groupNodesByType(nodes)).toMatchObject({
      [ELEMENT_PARAGRAPH]: [nodes[0], nodes[2]],
      [ELEMENT_LAYOUT]: [nodes[1]],
      text: [nodes[3]],
    });
  });
});
