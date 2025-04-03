import { describe, it, beforeEach, expect } from 'vitest';
import { createSerializer, formatComplexResults } from './serializer';
import { Computer, parseBlockOrThrow } from '@decipad/computer';
import { EditorController } from '../EditorController';
import { Result } from '@decipad/language-interfaces';
import { N } from '@decipad/number';

describe('Serializer', () => {
  let computer = new Computer();
  const controller = new EditorController('id', []);
  let serializer = createSerializer(computer, controller);

  beforeEach(() => {
    computer = new Computer();
    serializer = createSerializer(computer, controller);
  });

  it('Can serialize notebook variable', async () => {
    await computer.pushProgramBlocks([
      {
        id: 'id',
        type: 'identified-block',
        block: parseBlockOrThrow('var = 5', 'id'),
      },
    ]);

    expect(await serializer.getVariables()).toMatchInlineSnapshot(`
			[
			  "var = 5",
			]
		`);
  });

  it('Can serialize notebook variables (number, string, boolean)', async () => {
    await computer.pushProgramBlocks([
      {
        id: 'id-0',
        type: 'identified-block',
        block: parseBlockOrThrow('var0 = 5', 'id-0'),
      },
      {
        id: 'id-1',
        type: 'identified-block',
        block: parseBlockOrThrow('var1 = "hello"', 'id-1'),
      },
      {
        id: 'id-2',
        type: 'identified-block',
        block: parseBlockOrThrow('var2 = true', 'id-2'),
      },
    ]);

    expect(await serializer.getVariables()).toMatchInlineSnapshot(`
			[
			  "var0 = 5",
			  "var1 = "hello"",
			  "var2 = true",
			]
		`);
  });
});

describe('Formats tables and columns', () => {
  it('can format columns', async () => {
    const valueGen = async function* (_start?: number, _end?: number) {
      for (let i = _start; i < _end; i++) {
        yield N(i);
      }
    };

    const formatted = await formatComplexResults({
      type: {
        kind: 'column',
        atParentIndex: null,
        indexedBy: null,
        cellType: {
          kind: 'number',
        },
      },
      value: valueGen,
    } satisfies Result.Result<'column'>);

    expect(formatted).toMatchInlineSnapshot(`"[0,1,2,3,4,5,6,7,8,9]"`);
  });

  it.todo('can format a nested column', async () => {
    const valueGen = async function* (_start?: number, _end?: number) {
      for (let i = _start; i < _end; i++) {
        yield N(i);
      }
    };

    const columnGen = async function* (_start?: number, _end?: number) {
      for (let i = _start; i < _end; i++) {
        yield valueGen;
      }
    };

    const formatted = await formatComplexResults({
      type: {
        kind: 'column',
        atParentIndex: null,
        indexedBy: null,
        cellType: {
          kind: 'column',
          cellType: {
            kind: 'number',
          },
        },
      },
      value: columnGen,
    } satisfies Result.Result<'column'>);

    expect(formatted).toMatchInlineSnapshot(
      `"[column of number,column of number,column of number,column of number,column of number,column of number,column of number,column of number,column of number,column of number]"`,
    );
  });

  it('can format a table', async () => {
    const valueGen = (multiplier: number) =>
      async function* (_start: number = 0, _end: number = Infinity) {
        for (let i = _start; i < _end; i++) {
          yield N(i * multiplier);
        }
      };

    const formatted = await formatComplexResults({
      type: {
        kind: 'table',
        columnNames: ['col1', 'col2'],
        columnTypes: [{ kind: 'number' }, { kind: 'number' }],
        indexName: null,
      },
      value: [valueGen(1), valueGen(2)],
    } satisfies Result.Result<'table'>);

    expect(formatted).toMatchInlineSnapshot(`
      "{
      col1 = [0,1,2,3,4,5,6,7,8,9]
      col2 = [0,2,4,6,8,10,12,14,16,18]
      }"
    `);
  });
});
