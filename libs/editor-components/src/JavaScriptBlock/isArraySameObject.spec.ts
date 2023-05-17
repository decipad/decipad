import { isArraySameObject } from './isArraySameObject';

it('returns false for arrays not containing objects', () => {
  const arr1 = [1, 2, 3];
  const arr2 = ['string', 'array'];
  const arr3 = [() => {}];
  const arr4 = [new Map()];
  const arr5 = [{ obj: 'key' }, 5];

  expect(isArraySameObject(arr1)).toBeFalsy();
  expect(isArraySameObject(arr2)).toBeFalsy();
  expect(isArraySameObject(arr3)).toBeFalsy();
  expect(isArraySameObject(arr4)).toBeFalsy();
  expect(isArraySameObject(arr5)).toBeFalsy();
});

it('returns false for nested structures', () => {
  const arr1 = [{ object: { nested: 5 } }];
  expect(isArraySameObject(arr1)).toBeFalsy();
});

it('returns false for array with object children but different keys', () => {
  const arr1 = [{ key1: 5 }, { key2: 10 }];
  const arr2 = [{ key1: 5 }, { key1: 10, extra: 'dsads' }];
  const arr3 = [{ key1: 5 }, { key1: 'difftype' }];
  expect(isArraySameObject(arr1)).toBeFalsy();
  expect(isArraySameObject(arr2)).toBeFalsy();
  expect(isArraySameObject(arr3)).toBeFalsy();
});

it('returns true when the array has same type of object', () => {
  const arr1 = [{ key1: 2312 }, { key1: 32132121 }];
  const arr2 = [{ anotherKey: 'dsadas' }, { anotherKey: 'dsadnsaj' }];

  expect(isArraySameObject(arr1)).toBeTruthy();
  expect(isArraySameObject(arr2)).toBeTruthy();
});
