import { N } from '@decipad/number';
import { fromJS, ColumnLike } from '../value';
import { ProgressivePrevious } from './ProgressivePrevious';

it('materializes a row progressively', () => {
  const thisColumn = fromJS([1, 2, 3]) as ColumnLike;
  jest
    .spyOn(thisColumn, 'atIndex')
    .mockImplementation((i) => thisColumn.values[i]);

  const p = new ProgressivePrevious(fromJS(999), 3);

  expect(() => p.atIndex(0)).toThrow(/self-referential/i);
  expect(() => p.atIndex(1)).toThrow(/self-referential/i);

  p.makeReadyToMaterialize(thisColumn);

  expect(p.atIndex(0).getData()).toEqual(N(999));
  expect(p.atIndex(1).getData()).toEqual(N(1));
  expect(p.atIndex(2).getData()).toEqual(N(2));
  expect(() => p.atIndex(-1).getData()).toThrow(/out of bounds/i);
  expect(() => p.atIndex(3).getData()).toThrow(/out of bounds/i);

  expect(p.values).toHaveLength(3);
});
