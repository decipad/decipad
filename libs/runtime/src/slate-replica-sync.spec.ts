import { DeciRuntime } from './';
import {
  Editor,
  createEditor,
  Operation as SlateOperation,
  Element,
} from 'slate';
import { PadEditor } from './pad-editor';
import { LoremIpsum } from 'lorem-ipsum';
import { nanoid } from 'nanoid';

const lorem = new LoremIpsum({
  sentencesPerParagraph: {
    max: 8,
    min: 4,
  },
  wordsPerSentence: {
    max: 16,
    min: 4,
  },
});

const docId = 'docid';

describe('slate to replica sync', () => {
  let deci: DeciRuntime, editor: Editor, model: PadEditor;
  let firstText: string;
  let secondText: string;

  beforeAll(async () => {
    deci = new DeciRuntime('TEST_USER_ID', 'TEST_ACTOR_ID');
    await deci.workspace('workspaceid').pads.create({
      id: docId,
      name: 'test pad',
      workspaceId: 'workspaceid',
      lastUpdatedAt: new Date(),
      tags: [],
      permissions: [],
    });
    model = deci.workspace('workspaceid').pads.edit(docId);

    editor = createEditor();

    const editorApply = editor.apply;
    editor.apply = (op) => {
      return editorApply.call(editor, op);
    };

    editor.onChange = () => {
      const ops = editor.operations;
      if (ops && ops.length) {
        model.sendSlateOperations(ops);
      }
    };

    editor.children = model.getValue() as Sync.Node[];
  });

  test('text insertion works', async () => {
    const [ops, text] = createRandomInsertSlateOperations();
    firstText = text;
    for (const op of ops) {
      editor.apply(op);
    }

    // wait until slate sends ops to model and model processes them
    await Promise.resolve();
    model.flush();

    expect(model.getValue()).toMatchObject(editor.children);

    expect(model.getValue()).toMatchObject([
      {
        children: [
          {
            type: 'p',
            children: [
              {
                text: text,
              },
            ],
          },
          {
            type: 'p',
            children: [
              {
                text: '',
              },
            ],
          },
        ],
      },
    ]);
  });

  test('carriage return at end of line works', async () => {
    editor.apply({
      type: 'split_node',
      path: [0, 0, 0],
      position: firstText.length,
      properties: {},
    });

    editor.apply({
      type: 'split_node',
      path: [0, 0],
      position: 1,
      properties: {
        type: 'p',
        id: model.getValue()[0].children[0].id,
      },
    });

    // wait until slate sends ops to model and model processes them
    await Promise.resolve();
    model.flush();

    expect(model.getValue()).toMatchObject(editor.children);

    expect(model.getValue()).toMatchObject([
      {
        children: [
          {
            type: 'p',
            children: [
              {
                text: firstText,
              },
            ],
          },
          {
            type: 'p',
            children: [
              {
                text: '',
              },
            ],
          },
          {
            type: 'p',
            children: [
              {
                text: '',
              },
            ],
          },
        ],
      },
    ]);
  });

  test('more text after works', async () => {
    const [ops, text] = createRandomInsertSlateOperations(1);
    secondText = text;
    for (const op of ops) {
      editor.apply(op);
    }

    // wait until slate sends ops to model and model processes them
    await Promise.resolve();
    model.flush();

    expect(model.getValue()).toMatchObject(editor.children);

    expect(model.getValue()).toMatchObject([
      {
        children: [
          {
            type: 'p',
            children: [
              {
                text: firstText,
              },
            ],
          },
          {
            type: 'p',
            children: [
              {
                text: secondText,
              },
            ],
          },
          {
            type: 'p',
            children: [
              {
                text: '',
              },
            ],
          },
          {
            type: 'p',
            children: [
              {
                text: '',
              },
            ],
          },
        ],
      },
    ]);
  });

  test('random edits work', async () => {
    for (let i = 0; i < 100; i++) {
      const op = randomEdit(editor);
      editor.apply(op);
    }

    // wait until slate sends ops to model and model processes them
    await Promise.resolve();
    model.flush();

    expect(model.getValue()).toMatchObject(editor.children);
  });

  test('merges two lines', async () => {
    const ops = mergeTwoFirstLines(editor);
    for (const op of ops) {
      editor.apply(op);
    }

    // wait until slate sends ops to model and model processes them
    await Promise.resolve();
    model.flush();

    expect(model.getValue()).toMatchObject(editor.children);
    // console.log(JSON.stringify(editor.children, null, '\t'));
  });

  test('removes node', async () => {
    const ops = removeRandomNode(editor);

    for (const op of ops) {
      editor.apply(op);
    }

    // wait until slate sends ops to model and model processes them
    await Promise.resolve();
    model.flush();

    expect(model.getValue()).toMatchObject(editor.children);
  });

  test('moves node', async () => {
    const ops = moveRandomNode(editor);

    for (const op of ops) {
      editor.apply(op);
    }

    // wait until slate sends ops to model and model processes them
    await Promise.resolve();
    model.flush();

    expect(model.getValue()).toMatchObject(editor.children);
  });

  test('sets node', async () => {
    editor.apply({
      type: 'set_node',
      path: [0, 0, 0],
      properties: { bold: undefined },
      newProperties: { bold: true },
    });

    // wait until slate sends ops to model and model processes them
    await Promise.resolve();
    model.flush();

    expect(model.getValue()).toMatchObject(editor.children);
  });

  test('unsets node', async () => {
    editor.apply({
      type: 'set_node',
      path: [0, 0, 0],
      properties: { bold: true },
      newProperties: { bold: undefined },
    });

    // wait until slate sends ops to model and model processes them
    await Promise.resolve();
    model.flush();

    expect(model.getValue()).toMatchObject(editor.children);
  });

  afterAll(() => {
    model.stop();
    deci.stop();
  });
});

function createRandomInsertSlateOperations(
  line = 0
): [SlateOperation[], string] {
  const ops: SlateOperation[] = [];

  const text = randomText();
  let i = 0;

  for (const c of text) {
    ops.push({
      type: 'insert_text',
      path: [0, line, 0],
      offset: i,
      text: c,
    });

    if (i === 0) {
      ops.push({
        type: 'insert_node',
        path: [0, line + 1],
        node: {
          type: 'p',
          children: [{ text: '' }],
          id: nanoid(),
        },
      });
    }

    i++;
  }

  return [ops, text];
}

function randomText() {
  return lorem.generateWords(4);
}

function randomEdit(editor: Editor): SlateOperation {
  const children = editor.children;
  if (children.length < 0) {
    throw new Error('no children in editor');
  }
  const root = children[0] as Element;
  const candidates = root.children;
  if (candidates.length === 0) {
    throw new Error('no candidates');
  }
  const pickedIndex = Math.floor(Math.random() * candidates.length);
  const candidate = candidates[pickedIndex] as Element;
  const text = candidate.children[0].text as string;
  const willRemove = !!text && Math.random() > 0.5;
  const pickedCharIndex = Math.floor(Math.random() * text.length);

  if (willRemove) {
    return {
      path: [0, pickedIndex, 0],
      text: text[pickedCharIndex],
      type: 'remove_text',
      offset: pickedCharIndex,
    };
  } else {
    return {
      type: 'insert_text',
      path: [0, pickedIndex, 0],
      text: randomChar(),
      offset: pickedCharIndex,
    };
  }
}

function randomChar(): string {
  const word = lorem.generateWords(1);
  const charIndex = Math.floor(Math.random() * word.length);
  return word[charIndex];
}

function mergeTwoFirstLines(editor: Editor): SlateOperation[] {
  const children = editor.children;
  if (children.length < 0) {
    throw new Error('no children in editor');
  }
  const root = children[0] as Element;
  const candidates = root.children;
  if (candidates.length === 0) {
    throw new Error('no candidates');
  }

  const ops: SlateOperation[] = [];

  ops.push({
    type: 'remove_text',
    text: '',
    offset: (((candidates[0] as Element).children[0] as Element).text as string)
      .length,
    path: [0, 0, 0],
  });

  ops.push({
    type: 'remove_text',
    text: '',
    path: [0, 1, 0],
    offset: 0,
  });

  const secondLine = candidates[1];

  ops.push({
    type: 'merge_node',
    path: [0, 1],
    position: 1,
    properties: {
      type: secondLine.type,
      id: secondLine.id,
    },
  });

  return ops;
}

function removeRandomNode(editor: Editor): SlateOperation[] {
  const ops: SlateOperation[] = [];

  const children = editor.children;
  if (children.length < 0) {
    throw new Error('no children in editor');
  }
  const root = children[0] as Element;
  const candidates = root.children;
  if (candidates.length === 0) {
    throw new Error('no candidates');
  }

  const selectedIndex = Math.floor(Math.random() * candidates.length);
  ops.push({
    type: 'remove_node',
    path: [0, selectedIndex],
    node: candidates[selectedIndex],
  });

  return ops;
}

function moveRandomNode(editor: Editor): SlateOperation[] {
  const ops: SlateOperation[] = [];

  const children = editor.children;
  if (children.length < 0) {
    throw new Error('no children in editor');
  }
  const root = children[0] as Element;
  const candidates = root.children;
  if (candidates.length < 2) {
    throw new Error('less than 2 candidates');
  }

  const selectedIndex = Math.floor(Math.random() * candidates.length);

  let targetIndex;
  do {
    targetIndex = Math.floor(Math.random() * candidates.length);
  } while (targetIndex !== selectedIndex);

  ops.push({
    type: 'move_node',
    path: [0, selectedIndex],
    newPath: [0, targetIndex],
  });

  return ops;
}
