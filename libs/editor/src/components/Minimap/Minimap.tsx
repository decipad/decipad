import { isElement, ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { useResults } from '@decipad/react-contexts';
import { atoms, icons } from '@decipad/ui';
import { Editor, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';

const minimapStyle = {
  width: '250px',
  padding: '24px',
  position: 'relative',
} as const;
const minimapStickyPartStyle = {
  position: 'sticky',
  top: '24px',
  right: '10px',
} as const;
const minimapTitleStyle = {
  fontSize: '24px',
};

const varIcons = {
  number: <icons.Number />,
  date: <icons.Calendar />,
  table: <icons.Table />,
  function: <icons.Formula />,
};
const defaultIcon = <icons.Placeholder />;

export const Minimap: React.FC<{ editor: Editor }> = ({ editor }) => {
  const results = useResults();
  console.log('XXXXXXx', results)

  const onClickVariable = (variableName: string) => {
    const isCodeLine = !!Editor.above(editor, {
      match: (node) => isElement(node) && node.type === ELEMENT_CODE_LINE,
    });
    if (isCodeLine) {
      Transforms.insertText(editor, variableName);
    }
  };
  const scrollToVariable = (blockId: string) => {
    const node = editor.children.find(
      (child) => isElement(child) && child.id === blockId
    );
    if (node) {
      const domNode = ReactEditor.toDOMNode(editor as ReactEditor, node);
      domNode?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div css={minimapStyle}>
      <div css={minimapStickyPartStyle}>
        <h4 css={minimapTitleStyle}>Data Summary</h4>
        <ul>
          {Object.entries(results.blockResults).map(([blockId, result]) => {
            const variableName = result.results[0]?.variableName;
            const varType = result.results[0]?.type.kind;

            if (variableName) {
              return (
                <li
                  key={blockId}
                  onClick={(e) => {
                    e.stopPropagation();
                    scrollToVariable(blockId);
                  }}
                  css={{
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                  }}
                >
                  <span
                    css={{
                      display: 'inline-block',
                      marginTop: '5px',
                      width: '14px',
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onClickVariable(variableName);
                    }}
                  >
                  {varIcons[varType] ||  defaultIcon} 
                  </span>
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
