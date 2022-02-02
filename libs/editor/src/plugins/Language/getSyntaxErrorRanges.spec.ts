import { IdentifiedResult } from '@decipad/language';
import { getSyntaxErrorRanges } from './getSyntaxErrorRanges';

const path = [0];
const offset = 10;

it('should return no range when there is no line result', () => {
  expect(getSyntaxErrorRanges(path, undefined)).toEqual([]);
});

it('should return no range when there is no syntax error', () => {
  expect(
    getSyntaxErrorRanges(path, { isSyntaxError: false } as IdentifiedResult)
  ).toEqual([]);
});

it('should return no range for invalid error constructs', () => {
  expect(
    getSyntaxErrorRanges(path, { isSyntaxError: true } as IdentifiedResult)
  ).toEqual([]);
  expect(
    getSyntaxErrorRanges(path, {
      isSyntaxError: true,
      error: { message: 'some error' },
    } as IdentifiedResult)
  ).toEqual([]);
  expect(
    getSyntaxErrorRanges(path, {
      isSyntaxError: true,
      error: { bracketError: { open: {} } },
    } as IdentifiedResult)
  ).toEqual([]);
});

describe('when it is a syntax error', () => {
  it('should return a range', () => {
    expect(
      getSyntaxErrorRanges(path, {
        isSyntaxError: true,
        error: {
          blockId: '123',
          message: 'some error',
          token: {
            offset,
          },
        },
      } as IdentifiedResult)
    ).toEqual([
      {
        anchor: { offset, path },
        focus: { offset: offset + 1, path },
        syntaxError: true,
      },
    ]);
  });
});

describe('when it is a bracket error', () => {
  it('should return two ranges for a mismatched-brackets error', () => {
    const offset2 = offset * 2;
    expect(
      getSyntaxErrorRanges(path, {
        isSyntaxError: true,
        error: {
          blockId: '123',
          message: 'some error',
          bracketError: {
            type: 'mismatched-brackets',
            close: { offset: offset2 },
            open: { offset },
          },
        },
      } as IdentifiedResult)
    ).toEqual([
      {
        anchor: { offset, path },
        focus: { offset: offset + 1, path },
        kind: 'mismatched-brackets',
        syntaxError: true,
      },
      {
        anchor: { offset: offset2, path },
        focus: { offset: offset2 + 1, path },
        kind: 'mismatched-brackets',
        syntaxError: true,
      },
    ]);
  });

  it.each([
    ['never-closed', 'open'],
    ['never-opened', 'close'],
  ])('should return a range for a %s error', (kind, errorProp) => {
    expect(
      getSyntaxErrorRanges(path, {
        isSyntaxError: true,
        error: {
          blockId: '123',
          message: 'some error',
          bracketError: {
            type: kind,
            [errorProp]: { offset },
          },
        },
      } as IdentifiedResult)
    ).toEqual([
      {
        anchor: { offset, path },
        focus: { offset: offset + 1, path },
        kind,
        syntaxError: true,
      },
    ]);
  });
});
