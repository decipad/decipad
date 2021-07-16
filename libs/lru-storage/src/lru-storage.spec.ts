import { LRUStorage } from './lru-storage';
import { TestStorage } from '@decipad/testutils';

describe('LRU Storage', () => {
  it('can be constructed with default store', () => {
    const s = new LRUStorage();
    s.setItem('key', 'value');
    expect(s.getItem('key')).toBe('value');
  });

  it('can be constructed with another store', () => {
    const s1 = new LRUStorage(new TestStorage());
    const s2 = new LRUStorage(new TestStorage());

    s1.setItem('key', 'value1');
    s2.setItem('key', 'value2');
    expect(s1.getItem('key')).toBe('value1');
    expect(s2.getItem('key')).toBe('value2');
  });
});
