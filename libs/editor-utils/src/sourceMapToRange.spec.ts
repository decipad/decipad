import { describe, it, expect } from 'vitest';
import {
  findAstNodeTypeForToken,
  nodesToOffsetMap,
  sourceMapToRange,
} from './sourceMapToRange';
import { parseBlockOrThrow, tokenize } from '@decipad/language';
import { SmartRefElement } from '@decipad/editor-types';

const smartRef = (name: string): SmartRefElement => ({
  type: 'smart-ref',
  lastSeenVariableName: name,
  text: '',
  blockId: '',
  columnId: '',
  id: '',
  children: [{ text: '' }],
});

describe('tokens to ast node', () => {
  it('returns correctly mapped parent AST node for identifier token', () => {
    const decilang = 'Foo';

    const block = parseBlockOrThrow(decilang);
    const tokenized = tokenize(decilang);

    expect(findAstNodeTypeForToken(tokenized[0], block.args[0]))
      .toMatchInlineSnapshot(`
        {
          "nodeType": "ref",
          "parentNodeType": "ref",
          "tokenEnd": 3,
          "tokenStart": 0,
        }
      `);
  });

  it('returns parent for function call arguments', () => {
    const decilang = 'f(x)';

    const block = parseBlockOrThrow(decilang);
    const [_, __, functionArguments] = tokenize(decilang);

    expect(block.args).toHaveLength(1);

    expect(findAstNodeTypeForToken(functionArguments, block.args[0]))
      .toMatchInlineSnapshot(`
        {
          "nodeType": "ref",
          "parentNodeType": "argument-list",
          "tokenEnd": 3,
          "tokenStart": 2,
        }
      `);
  });
});

describe('node offset map', () => {
  it('returns offset for single text node', () => {
    expect(nodesToOffsetMap([{ text: 'foo' }])).toMatchObject([[0, 2]]);
  });

  it('returns offset for single smart-ref node', () => {
    expect(nodesToOffsetMap([smartRef('MyRef')])).toMatchObject([[0, 4]]);
  });

  it('returns offset map for complex expression', () => {
    expect(
      nodesToOffsetMap([{ text: 'Foo = ' }, smartRef('Bar'), { text: ' + 1' }])
    ).toMatchObject([
      [0, 5],
      [6, 8],
      [9, 12],
    ]);
  });
});

describe('Turns text + SmartRefs into ranges', () => {
  it('returns range for basic identifier', () => {
    expect(sourceMapToRange([{ text: 'Foo' }])).toMatchObject([
      { anchor: { path: [0], offset: 0 }, focus: { path: [0], offset: 3 } },
    ]);
  });

  it('returns range for identifier expression', () => {
    expect(sourceMapToRange([{ text: 'Foo=5' }])).toMatchInlineSnapshot(`
      [
        {
          "anchor": {
            "offset": 0,
            "path": [
              0,
            ],
          },
          "focus": {
            "offset": 3,
            "path": [
              0,
            ],
          },
          "nodeType": "def",
          "parentNodeType": "assign",
        },
        {
          "anchor": {
            "offset": 3,
            "path": [
              0,
            ],
          },
          "focus": {
            "offset": 4,
            "path": [
              0,
            ],
          },
          "nodeType": "assign",
          "parentNodeType": "assign",
        },
        {
          "anchor": {
            "offset": 4,
            "path": [
              0,
            ],
          },
          "focus": {
            "offset": 5,
            "path": [
              0,
            ],
          },
          "nodeType": "literal",
          "parentNodeType": "assign",
        },
      ]
    `);
  });

  it('returns correct map with smart ref', () => {
    expect(
      sourceMapToRange([{ text: 'Foo=' }, smartRef('A'), { text: '+1' }])
    ).toMatchInlineSnapshot(`
      [
        {
          "anchor": {
            "offset": 0,
            "path": [
              0,
            ],
          },
          "focus": {
            "offset": 3,
            "path": [
              0,
            ],
          },
          "nodeType": "def",
          "parentNodeType": "assign",
        },
        {
          "anchor": {
            "offset": 3,
            "path": [
              0,
            ],
          },
          "focus": {
            "offset": 4,
            "path": [
              0,
            ],
          },
          "nodeType": "assign",
          "parentNodeType": "assign",
        },
        {
          "anchor": {
            "offset": 0,
            "path": [
              1,
            ],
          },
          "focus": {
            "offset": 1,
            "path": [
              1,
            ],
          },
          "nodeType": "ref",
          "parentNodeType": "argument-list",
        },
        {
          "anchor": {
            "offset": 0,
            "path": [
              2,
            ],
          },
          "focus": {
            "offset": 1,
            "path": [
              2,
            ],
          },
          "nodeType": "argument-list",
          "parentNodeType": "function-call",
        },
        {
          "anchor": {
            "offset": 1,
            "path": [
              2,
            ],
          },
          "focus": {
            "offset": 2,
            "path": [
              2,
            ],
          },
          "nodeType": "literal",
          "parentNodeType": "argument-list",
        },
      ]
    `);
  });
});

