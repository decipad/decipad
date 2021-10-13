import { css } from '@emotion/react';
import {
  ELEMENT_BLOCKQUOTE,
  getText,
  PlatePluginComponent,
  setNodes,
  useStoreEditorSelection,
  useStoreEditorState,
} from '@udecode/plate';
import { Editor, Path, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import {
  blockquote,
  cssVar,
  p16Regular,
  setCssVar,
} from '../../../../primitives';

const styles = css(p16Regular, {
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),
  borderLeft: `5px solid ${blockquote.rgb}`,
  padding: '8px 24px',
  margin: '16px 0',
});

export const BlockquoteElement: PlatePluginComponent = ({
  attributes,
  element,
  children,
}) => {
  // TODO move logic into editor
  const editor = useStoreEditorState();
  if (!editor) {
    throw new Error('where iz editor???');
  }
  const selection = useStoreEditorSelection();

  const path = ReactEditor.findPath(editor, element);
  const text = getText(editor, path);
  const statusMatch = text.match(/^\s*status\s*:\s*(.+)$/i);
  if (
    statusMatch &&
    !(
      selection &&
      (Path.isCommon(path, selection.anchor.path) ||
        Path.isCommon(path, selection.focus.path))
    )
  ) {
    const [, status] = statusMatch;
    const options = new Set([status, 'Work in Progress', 'In Review', 'Ready']);

    return (
      <p
        onClick={() => {
          Transforms.select(editor, path);
        }}
      >
        <div contentEditable={false}>
          {/progress|WIP/i.test(status)
            ? '⏳ '
            : /review/i.test(status)
            ? '👀 '
            : /ready|done/i.test(status)
            ? '✅ '
            : ''}
          Status:{' '}
          <select
            name="Status"
            value={status}
            onChange={(event) => {
              Transforms.delete(editor, {
                at: path,
                unit: 'block',
              });
              Transforms.insertNodes(
                editor,
                {
                  type: ELEMENT_BLOCKQUOTE,
                  children: [{ text: `Status: ${event.target.value}` }],
                },
                { at: path }
              );
              Transforms.select(editor, Path.next(path));
            }}
            onClick={(event) => event.stopPropagation()}
          >
            {Array.from(options).map((option) => (
              <option value={option}>{option}</option>
            ))}
          </select>
        </div>
        <blockquote {...attributes} css={css(styles, { display: 'none' })}>
          {children}
        </blockquote>
      </p>
    );
  }

  return (
    <blockquote css={styles} {...attributes}>
      {children}
    </blockquote>
  );
};
