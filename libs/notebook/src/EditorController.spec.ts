import { EditorController } from './EditorController';

describe('Translating paths by adding tab index', () => {
  const controller = new EditorController('id', []);

  it('Translates insert_text', () => {
    const translatedOp = controller.TranslateOp(0, {
      type: 'insert_text',
      path: [1, 0],
      offset: 5,
      text: 'Hello',
    });

    expect(translatedOp).toMatchObject({
      type: 'insert_text',
      path: [0, 1, 0],
      offset: 5,
      text: 'Hello',
    });
  });

  it('Translates move_node operation', () => {
    const translatedOp = controller.TranslateOp(5, {
      type: 'move_node',
      path: [1, 0],
      newPath: [2, 0],
    });

    expect(translatedOp).toMatchObject({
      type: 'move_node',
      path: [5, 1, 0],
      newPath: [5, 2, 0],
    });
  });

  it('Translates set_selection operation', () => {
    const translatedOp = controller.TranslateOp(2, {
      type: 'set_selection',
      properties: {
        focus: {
          path: [1, 2, 3],
          offset: 2,
        },
        anchor: {
          path: [1, 2, 3],
          offset: 2,
        },
      },
      newProperties: {
        focus: {
          path: [3, 2, 3],
          offset: 4,
        },
        anchor: {
          path: [1, 2, 3],
          offset: 2,
        },
      },
    });

    expect(translatedOp).toMatchObject({
      type: 'set_selection',
      properties: {
        focus: {
          path: [2, 1, 2, 3],
          offset: 2,
        },
        anchor: {
          path: [2, 1, 2, 3],
          offset: 2,
        },
      },
      newProperties: {
        focus: {
          path: [2, 3, 2, 3],
          offset: 4,
        },
        anchor: {
          path: [2, 1, 2, 3],
          offset: 2,
        },
      },
    });
  });
});

describe('Sub editors behavior', () => {
  it('should update controller children object if editor changes', () => {
    const initialHeading = 'Tab 0';
    const controller = new EditorController('id', [
      [
        {
          type: 'h1',
          id: '0-0',
          children: [{ text: '' }],
        },
      ],
    ]);

    const child = controller.children[0];
    const editor = controller.SubEditors[0];

    expect(editor.children === child.children).toBeTruthy();
    editor.insertText('test');
    expect(editor.children === child.children).toBeTruthy();

    expect(editor.children).toMatchObject([
      {
        type: 'h1',
        id: '0-0',
        children: [{ text: 'test' }],
      },
    ]);

    expect(child.children).toMatchObject([
      {
        type: 'h1',
        id: '0-0',
        children: [{ text: 'test' }],
      },
    ]);
  });
});
