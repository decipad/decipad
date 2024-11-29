import { it, expect } from 'vitest';
import { countTo } from './countTo';

it('counts to generator limit', () => {
  async function* smallGenerator() {
    yield 1;
    yield 1;
    yield 1;
  }

  expect(countTo(smallGenerator(), 10)).resolves.toBe(3);
});

it('stops count at hard stop', () => {
  async function* smallGenerator() {
    yield 1;
    yield 1;
    yield 1;
  }

  expect(countTo(smallGenerator(), 2)).resolves.toBe(2);
});

it('returns the max when generator and max are the same', () => {
  async function* smallGenerator() {
    yield 1;
    yield 1;
    yield 1;
  }

  expect(countTo(smallGenerator(), 3)).resolves.toBe(3);
});

it('works for bigger generators', () => {
  async function* smallGenerator() {
    for (let i = 0; i < 1000; i++) {
      yield 1;
    }
  }

  expect(countTo(smallGenerator(), 500)).resolves.toBe(500);
});

it('returns max if an array is provided', () => {
  async function* smallGenerator() {
    while (true) {
      yield 5;
    }
  }

  smallGenerator.__fromArray = [1, 2, 3, 4];

  expect(countTo(smallGenerator(), 2)).resolves.toBe(2);
});

it('uses array length if that is smaller than the max', () => {
  async function* smallGenerator() {
    while (true) {
      yield 5;
    }
  }

  const gen = smallGenerator();
  (gen as any).__fromArray = [1, 2, 3, 4];

  expect(countTo(gen, 10)).resolves.toBe(4);
});
