import { isElement, ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { useResults } from '@decipad/react-contexts';
import { atoms } from '@decipad/ui';
import { isCollapsed } from '@udecode/plate';
import { useEffect, useRef } from 'react';
import { BasePoint, Editor, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';

const minimapStyle = {
  width: '300px',
  padding: '24px',
  position: 'relative',
} as const;
const minimapStickyPartStyle = {
  position: 'sticky',
  top: '24px',
} as const;
const minimapTitleStyle = {
  fontSize: '24px',
};

export const Minimap: React.FC<{ editor: ReactEditor }> = ({ editor }) => {
  const results = useResults();
  const recentCursorRef = useRef<BasePoint | null>();
  useEffect(() => {
    if (editor.selection && isCollapsed(editor.selection)) {
      recentCursorRef.current = editor.selection.anchor;
    }
  }, [editor.selection]);

  const onClickVariable = (variableName: string) => () => {
    const anchor = editor.selection?.anchor;

    if (anchor) {
      const isCodeLine = !!Editor.above(editor, {
        match: (node) => isElement(node) && node.type === ELEMENT_CODE_LINE,
      });

      if (isCodeLine) {
        Transforms.insertText(editor, variableName);
      }
    }
  };

  return (
    <div css={minimapStyle}>
      <div css={minimapStickyPartStyle}>
        <h4 css={minimapTitleStyle}>Data Summary</h4>
        <ul>
          {Object.entries(results.blockResults).map(([blockId, result]) => {
            const variableName = result.results[0]?.variableName;
            if (variableName) {
              return (
                <li
                  key={blockId}
                  onClick={onClickVariable(variableName)}
                  css={{ cursor: 'pointer' }}
                >
                  <atoms.CodeVariable>
                    {result.results[0]?.variableName}
                  </atoms.CodeVariable>
                </li>
              );
            }
            return null;
          })}
        </ul>
      </div>
    </div>
  );
};
