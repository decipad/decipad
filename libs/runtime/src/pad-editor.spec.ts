// import { DeciRuntime } from './';
// import { createEditor } from 'slate';

// const docId = 'docid';

describe('pad editor', () => {
  it('works', () => {
    expect(true).toBe(true)
  })
  // test('sends changes', async () => {
  //   const deci = new DeciRuntime('TEST_ACTOR_ID');
  //   const model = deci.pads.editor(docId);

  //   const editor = createEditor();

  //   editor.onChange = () => {
  //     const ops = editor.operations;
  //     if (ops && ops.length) {
  //       model.sendSlateOperations(ops);
  //     }
  //   };

  //   editor.children = model.getValue() as Sync.Node[];

  //   editor.apply({
  //     type: 'insert_text',
  //     path: [0, 0, 0],
  //     offset: 0,
  //     text: 'A new string of text to be inserted.',
  //   });

  //   await timeout(1000);

  //   model.stop();

  //   deci.stop();
  // });

  // test('loads document as was saved', async () => {
  //   const deci = new DeciRuntime('TEST_ACTOR_ID');
  //   const model = deci.pads.editor(docId);

  //   const editor = createEditor();

  //   editor.onChange = () => {
  //     const ops = editor.operations;
  //     if (ops && ops.length) {
  //       model.sendSlateOperations(ops);
  //     }
  //   };

  //   editor.children = model.getValue() as Sync.Node[];

  //   expect(editor.children).toStrictEqual([
  //     {
  //       children: [
  //         {
  //           children: [
  //             {
  //               type: 'paragraph',
  //               text: 'A new string of text to be inserted.',
  //             },
  //           ],
  //         },
  //       ],
  //     },
  //   ]);

  //   model.stop();
  //   deci.stop();
  // });

  // it('runs code', async () => {
  //   const deci = new DeciRuntime('TEST_ACTOR_ID');
  //   const model = deci.pads.editor(docId);

  //   const editor = createEditor();

  //   editor.onChange = () => {
  //     const ops = editor.operations;
  //     if (ops && ops.length) {
  //       model.sendSlateOperations(ops);
  //     }
  //   };

  //   editor.children = model.getValue() as Sync.Node[];

  //   editor.apply({
  //     type: 'insert_node',
  //     path: [0, 0],
  //     node: {
  //       type: 'code_block',
  //       id: 'code block 1',
  //       children: [
  //         {
  //           text: 'a = 10 apples\nb = 20 apples\na + b',
  //         },
  //       ],
  //     },
  //   });

  //   await timeout(100);

  //   const result = await model.resultAt('code block 1', 3);
  //   expect(result.errors).toHaveLength(0);
  //   expect(result.type.possibleTypes).toEqual(['number']);
  //   expect(result.type.unit).toMatchObject([
  //     {
  //       exp: 1,
  //       multiplier: 1,
  //       known: false,
  //       unit: 'apples',
  //     },
  //   ]);
  //   expect(result.value).toEqual([30]);

  //   const result2 = await model.resultAt('code block 1', 2);
  //   expect(result.errors).toHaveLength(0);
  //   expect(result2.type.possibleTypes).toEqual(['number']);
  //   expect(result2.type.unit).toMatchObject([
  //     {
  //       exp: 1,
  //       multiplier: 1,
  //       known: false,
  //       unit: 'apples',
  //     },
  //   ]);
  //   expect(result2.value).toEqual([20]);

  //   model.stop();
  //   deci.stop();
  // });

  // it('handles syntax errors appropriately', async () => {
  //   const deci = new DeciRuntime('TEST_ACTOR_ID');
  //   const model = deci.pads.editor('some other doc id');

  //   const editor = createEditor();

  //   editor.onChange = () => {
  //     const ops = editor.operations;
  //     if (ops && ops.length) {
  //       model.sendSlateOperations(ops);
  //     }
  //   };

  //   editor.children = model.getValue() as Sync.Node[];

  //   editor.apply({
  //     type: 'insert_node',
  //     path: [0, 0],
  //     node: {
  //       type: 'code_block',
  //       id: 'code block 1',
  //       children: [
  //         {
  //           text: 'a = 10 apples\n b = b[)21$q',
  //         },
  //       ],
  //     },
  //   });

  //   await timeout(100);

  //   const result = await model.resultAt('code block 1', 3);
  //   expect(result.type).toBeUndefined();
  //   expect(result.value).toBeUndefined();
  //   expect(result.errors).toHaveLength(1);

  //   const error = result.errors[0];
  //   expect(error).toMatchObject({
  //     lineNumber: 2,
  //     columnNumber: 7,
  //     message: 'Syntax error at line 2 col 7',
  //   });

  //   model.stop();
  //   deci.stop();
  // });
});

// function timeout(ms: number) {
//   return new Promise((resolve) => {
//     setTimeout(() => resolve(), ms);
//   });
// }
