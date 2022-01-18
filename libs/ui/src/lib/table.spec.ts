import { SerializedUnits } from '@decipad/language';
import { All, Number, Placeholder, Text } from '../icons';
import { getTypeIcon } from './table';

describe('getTypeIcon()', () => {
  it('should return an icon for type date', () => {
    expect(getTypeIcon({ kind: 'date', date: 'day' })).toBe(Placeholder);
    expect(getTypeIcon({ kind: 'date', date: 'month' })).toBe(Placeholder);
    expect(getTypeIcon({ kind: 'date', date: 'year' })).toBe(Placeholder);
    expect(getTypeIcon({ kind: 'date', date: 'minute' })).toBe(Placeholder);
  });

  it('should return an icon for type number', () => {
    expect(getTypeIcon({ kind: 'number', unit: null })).toBe(Number);
  });

  it('should return an icon for type number with unit', () => {
    expect(
      getTypeIcon({
        kind: 'number',
        unit: { type: 'units' } as SerializedUnits,
      })
    ).toBe(All);
  });

  it('should return an icon for type string', () => {
    expect(getTypeIcon({ kind: 'string' })).toBe(Text);
  });
});
