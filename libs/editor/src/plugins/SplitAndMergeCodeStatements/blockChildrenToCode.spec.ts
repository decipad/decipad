import { Descendant } from 'slate';
import { blockChildrenToCode } from './blockChildrenToCode';

describe('blockChildrenToCode', () => {
  it('works on no children', () => {
    const children: Descendant[] = [];
    expect(blockChildrenToCode(children)).toBe('');
  });

  it('works on one child with one empty text node', () => {
    const children: Descendant[] = [
      {
        type: 'code_line',
        children: [{ text: '' }],
      } as Descendant,
    ];
    expect(blockChildrenToCode(children)).toBe('');
  });

  it('concatenates multiple text nodes into one', () => {
    const children: Descendant[] = [
      {
        type: 'code_line',
        children: [{ text: 'a = ' }, { text: '1' }],
      } as Descendant,
    ];
    expect(blockChildrenToCode(children)).toBe('a = 1');
  });

  it('concatenates multiple incomplete code_line nodes into different lines', () => {
    const children: Descendant[] = [
      {
        type: 'code_line',
        children: [{ text: 'a = 1' }],
      } as Descendant,
      {
        type: 'code_line',
        children: [{ text: 't = {' }],
      } as Descendant,
      {
        type: 'code_line',
        children: [{ text: '' }],
      } as Descendant,
      {
        type: 'code_line',
        children: [{ text: '}' }],
      } as Descendant,
      {
        type: 'code_line',
        children: [{ text: 'b = 2' }],
      } as Descendant,
    ];
    expect(blockChildrenToCode(children)).toBe('a = 1\nt = {\n\n}\nb = 2');
  });
});
