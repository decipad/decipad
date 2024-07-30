import { it } from 'vitest';
import { createDataTabEditor } from './dataTabEditor';
import { ELEMENT_DATA_TAB_CHILDREN } from '@decipad/editor-types';

it('only allows data tab element children to be present', () => {
  const editor = createDataTabEditor();

  editor.children = [{ type: 'not-correct', children: [] }] as any;
  editor.normalize({ force: true });

  expect(editor.children).toMatchInlineSnapshot();
});

it('normalizes empty elements correctly', () => {
  const editor = createDataTabEditor();

  editor.children = [{ type: ELEMENT_DATA_TAB_CHILDREN, children: [] }] as any;
  editor.normalize({ force: true });

  expect(editor.children).toMatchInlineSnapshot();
});

it('fixes duplicate IDs', () => {
  const editor = createDataTabEditor();

  editor.children = [
    { id: '1', type: ELEMENT_DATA_TAB_CHILDREN, children: [] },
    { id: '1', type: ELEMENT_DATA_TAB_CHILDREN, children: [] },
  ] as any;
  editor.normalize({ force: true });

  expect(editor.children).toMatchInlineSnapshot();
});
