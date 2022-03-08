import { kinds as elements } from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { render, waitFor } from '@testing-library/react';
import {
  createEditorPlugins,
  createHeadingPlugin,
  Plate,
  PlatePluginComponent,
} from '@udecode/plate';
import { Transforms } from 'slate';
import { findDomNodePath } from '../../utils/slateReact';
import { Title } from './Title';

it('shows a placeholder only when empty', async () => {
  const editor = createEditorPlugins();
  const { getByText } = render(
    <Plate
      editor={editor}
      initialValue={[
        { type: elements.ELEMENT_H1, children: [{ text: 'text' }] },
      ]}
      plugins={[createHeadingPlugin({ levels: 1 })]}
      components={{ [elements.ELEMENT_H1]: Title as PlatePluginComponent }}
      editableProps={{ scrollSelectionIntoView: noop }}
    />
  );
  const h1Element = getByText('text').closest('h1');

  Transforms.insertText(editor, 'text2', {
    at: findDomNodePath(editor, getByText('text')),
  });
  Transforms.select(editor, {
    path: findDomNodePath(editor, getByText('text')),
    offset: 0,
  });
  await waitFor(() => expect(h1Element).toHaveTextContent('text2'));
  expect(h1Element).not.toHaveAttribute('aria-placeholder');

  Transforms.delete(editor, {
    at: findDomNodePath(editor, getByText('text2')),
    unit: 'word',
  });
  await waitFor(() => expect(h1Element).toHaveTextContent(/^$/));
  expect(h1Element).toHaveAttribute(
    'aria-placeholder',
    expect.stringMatching(/title/i)
  );
});

it('autofocuses on first render', async () => {
  const editor = createEditorPlugins();
  const { getByRole } = render(
    <Plate
      editor={editor}
      initialValue={[
        { type: elements.ELEMENT_H1, children: [{ text: 'text' }] },
      ]}
      plugins={[createHeadingPlugin({ levels: 1 })]}
      components={{ [elements.ELEMENT_H1]: Title as PlatePluginComponent }}
      editableProps={{ scrollSelectionIntoView: noop }}
    />
  );

  expect(document.activeElement).toBe(getByRole('textbox'));
  expect(editor.selection!.focus.path).toEqual([0, 0]);
});
