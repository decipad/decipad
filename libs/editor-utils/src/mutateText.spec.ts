import {
  ELEMENT_H1,
  ELEMENT_PARAGRAPH,
  H1Element,
  MyEditor,
  ParagraphElement,
} from '@decipad/editor-types';
import { createPlateEditor, insertNodes } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { mutateText } from './mutateText';

describe('mutateText', () => {
  it('leaves text unchanged', () => {
    const h1: H1Element = {
      id: nanoid(),
      type: ELEMENT_H1,
      children: [{ text: 'title' }],
    };
    const p: ParagraphElement = {
      id: nanoid(),
      type: 'p',
      children: [{ text: 'hey' }],
    };
    const editor = createPlateEditor() as MyEditor;
    insertNodes(editor, [h1, p]);
    mutateText(editor, [1])('hey');
    expect(editor.children[1]).toBe(p);
  });

  it('adds to the beginning', () => {
    const editor = createPlateEditor() as MyEditor;
    const h1: H1Element = {
      id: nanoid(),
      type: ELEMENT_H1,
      children: [{ text: 'hey' }],
    };
    const p: ParagraphElement = {
      id: nanoid(),
      type: ELEMENT_PARAGRAPH,
      children: [{ text: 'hey' }],
    };
    insertNodes(editor, [h1, p]);
    mutateText(editor, [1])('oh hey');
    expect(editor.children[1].children[0].text).toEqual('oh hey');
  });

  it('adds to the end', () => {
    const editor = createPlateEditor() as MyEditor;
    const h1: H1Element = {
      id: nanoid(),
      type: ELEMENT_H1,
      children: [{ text: 'hey' }],
    };
    const p: ParagraphElement = {
      id: nanoid(),
      type: ELEMENT_PARAGRAPH,
      children: [{ text: 'hey' }],
    };
    insertNodes(editor, [h1, p]);
    mutateText(editor, [1])('hey there!');
    expect(editor.children[1].children[0].text).toEqual('hey there!');
  });

  it('adds in the middle', () => {
    const editor = createPlateEditor() as MyEditor;
    const h1: H1Element = {
      id: nanoid(),
      type: ELEMENT_H1,
      children: [{ text: 'hey' }],
    };
    const p: ParagraphElement = {
      id: nanoid(),
      type: ELEMENT_PARAGRAPH,
      children: [{ text: 'hey' }],
    };
    insertNodes(editor, [h1, p]);
    mutateText(editor, [1])('heeeeeey');
    expect(editor.children[1].children[0].text).toEqual('heeeeeey');
  });
});
