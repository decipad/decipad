import { describe, it, beforeEach, expect } from 'vitest';
import { createSerializer } from './serializer';
import { Computer, parseBlockOrThrow } from '@decipad/computer';
import { EditorController } from '../EditorController';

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

    await expect(serializer.getVariables()).resolves.toMatchInlineSnapshot(`
      [
        "\`\`\`deci
      var = 5
      \`\`\`",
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

    await expect(serializer.getVariables()).resolves.toMatchInlineSnapshot(`
      [
        "\`\`\`deci
      var0 = 5
      \`\`\`",
        "\`\`\`deci
      var1 = "hello"
      \`\`\`",
        "\`\`\`deci
      var2 = true
      \`\`\`",
      ]
    `);
  });
});
