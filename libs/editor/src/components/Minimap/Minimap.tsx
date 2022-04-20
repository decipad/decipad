import { isElement, ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { serializeType } from '@decipad/language';
import { useComputer, useResults } from '@decipad/react-contexts';
import { atoms, icons } from '@decipad/ui';
import { useEffect, useState } from 'react';
import { Editor, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { getCursorPos } from '../../plugins/Language/getCursorPos';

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
  const computer = useComputer();
  const [cursorBlock, setCursorBlock] = useState<string | null>();

  useEffect(() => {
    const eff = setInterval(() => {
      setCursorBlock(getCursorPos(editor));
    }, 300);
    return () => clearInterval(eff);
  });

  const onClickVariable = (variableName: string, listy = false) => {
    const isCodeLine = !!Editor.above(editor, {
      match: (node) => isElement(node) && node.type === ELEMENT_CODE_LINE,
    });

    if (isCodeLine) {
      let toInsert = variableName
      if (listy && confirm('This is a list. Want to sum?')) {
        toInsert = `total(${toInsert})`
      }
      Transforms.insertText(editor, toInsert);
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

  let visible = true;
  return (
    <div css={minimapStyle}>
      <div css={minimapStickyPartStyle}>
        <h4 css={minimapTitleStyle}>Data Summary</h4>
        <ul>
          {Object.entries(results.blockResults).map(([blockId, result]) => {
            const weAreOnTheVariable = cursorBlock && blockId === cursorBlock
            try {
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
                      opacity: visible ? '1' : '0.7',
                    }}
                  >
                    <VarIcon
                      onClick={(e) => {
                        e.stopPropagation();
                        onClickVariable(variableName);
                      }}
                    >
                      {varIcons[varType] || defaultIcon}
                    </VarIcon>
                    {' '}
                    <atoms.CodeVariable>{variableName}</atoms.CodeVariable>
                    {(() => {
                      const varType =
                        computer.computationRealm.inferContext.stack.get(
                          variableName
                        );
                      if (varType?.columnNames) {
                        return (
                          <ul>
                            {varType.columnNames?.map((colName, i) => {
                              const colType = varType?.columnTypes?.[i];
                              const colIcon = colType
                                ? varIcons[serializeType(colType).kind]
                                : null;

                              const toInsert = weAreOnTheVariable ? colName : `${variableName}.${colName}`;

                              return (
                                <>
                                  <li css={{paddingLeft: 18}}>
                                    <VarIcon
                                      key={colName}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onClickVariable(toInsert, !weAreOnTheVariable);
                                      }}
                                    >
                                      {colIcon || defaultIcon}
                                    </VarIcon>{' '}
                                    <atoms.CodeVariable>{colName}</atoms.CodeVariable>
                                  </li>
                                </>
                              );
                            })}
                          </ul>
                        );
                      }
                      return null;
                    })()}
                  </li>
                );
              }
              return null;
            } finally {
              if (weAreOnTheVariable) {
                visible = false;
              }
            }
          })}
        </ul>
      </div>
    </div>
  );
};

const VarIcon = (props: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      css={{
        display: 'inline-block',
        marginTop: '5px',
        width: '14px',
      }}
      {...props}
    />
  );
};
