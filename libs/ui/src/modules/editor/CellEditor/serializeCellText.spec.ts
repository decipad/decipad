import { parseCellText } from './serializeCellText';

it('should parse a cell text containing multiple refs', () => {
  const text = '1+exprRef_aA_0+2+exprRef_bB_1+3';
  const result = parseCellText(text);
  expect(result).toEqual([
    { text: '1+' },
    { blockId: 'aA_0' },
    { text: '+2+' },
    { blockId: 'bB_1' },
    { text: '+3' },
  ]);
});

it('should return an empty text if the cell is empty', () => {
  const result = parseCellText('');
  expect(result).toEqual([{ text: '' }]);
});
