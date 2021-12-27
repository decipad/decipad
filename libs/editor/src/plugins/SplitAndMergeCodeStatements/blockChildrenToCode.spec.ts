import { Descendant } from 'slate';
import { blockChildrenToCode } from './blockChildrenToCode';

const codeLine = (text: string): Descendant =>
  ({
    type: 'code_line',
    children: [{ text }],
  } as Descendant);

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
      codeLine('a = 1'),
      codeLine('t = {'),
      codeLine(''),
      codeLine('}'),
      codeLine('b = 2'),
    ];
    expect(blockChildrenToCode(children)).toBe('a = 1\nt = {\n\n}\nb = 2');
  });
});
