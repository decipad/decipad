import { isElement, ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { OneResult, serializeType } from '@decipad/language';
import { useComputer, useResults } from '@decipad/react-contexts';
import { atoms, icons } from '@decipad/ui';
import { useEffect, useState } from 'react';
import { Point, Editor, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { getCursorPos } from '../../plugins/Language/getCursorPos';
import { getText } from '@udecode/plate';
import Fraction from 'fraction.js/bigfraction';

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

export const findWordStart = (editor: Editor, at: Point): WordStart => {
  return findWordStartAcc(editor, at, '');
};

const findWordStartAcc = (
  editor: Editor,
  point: Point,
  word: string
): WordStart => {
  const prevPoint = Editor.before(editor, point, {
    distance: 1,
    unit: 'character',
  });
  if (!prevPoint) {
    return { word, start: point };
  }

  const char = getText(editor, { anchor: point, focus: prevPoint });
  if (!/[a-z]/i.test(char)) {
    return { word, start: point };
  }

  return findWordStartAcc(editor, prevPoint, char + word);
};

type WordStart = {
  word: string;
  start: Point;
};

export const Minimap: React.FC<{
  editor: Editor;
  tableSelectionNumbers: OneResult[][];
}> = ({ editor, tableSelectionNumbers }) => {
  const results = useResults();
  const computer = useComputer();
  const [cursorBlock, setCursorBlock] = useState<string | null>();
  const [word, setWord] = useState<string>('');

  useEffect(() => {
    const eff = setInterval(() => {
      setCursorBlock(getCursorPos(editor));
      if (editor.selection) {
        const { word: w } = findWordStart(editor, editor.selection.focus);
        setWord(w);
      }
    }, 300);
    return () => clearInterval(eff);
  });

  const onClickVariable = (variableName: string, listy = false) => {
    const isCodeLine = !!Editor.above(editor, {
      match: (node) => isElement(node) && node.type === ELEMENT_CODE_LINE,
    });

    if (isCodeLine) {
      let toInsert = variableName;
      if (listy && confirm('This is a list. Want to sum?')) {
        toInsert = `total(${toInsert})`;
      }
      if(word){
        editor.deleteBackward('word');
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

  const re = new RegExp(word.toLowerCase().split('').join('.*'), 'i');
  let visible = true;
  return (
    <div css={minimapStyle}>
      <div css={minimapStickyPartStyle}>
        <div>
          <h4 css={minimapTitleStyle}>Data Summary</h4>
          <ul>
            {Object.entries(results.blockResults).map(([blockId, result]) => {
              const weAreOnTheVariable = cursorBlock && blockId === cursorBlock;
              const varMatchesText = result.results[0]?.variableName?.match(re);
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
                        opacity: (
                          word && cursorBlock
                            ? varMatchesText && visible
                            : visible
                        )
                          ? '1'
                          : '0.5',
                      }}
                    >
                      <VarIcon
                        onClick={(e) => {
                          e.stopPropagation();
                          onClickVariable(variableName);
                        }}
                      >
                        {varIcons[varType] || defaultIcon}
                      </VarIcon>{' '}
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

                                const toInsert = weAreOnTheVariable
                                  ? colName
                                  : `${variableName}.${colName}`;

                                return (
                                  <>
                                    <li css={{ paddingLeft: 18 }}>
                                      <VarIcon
                                        key={colName}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onClickVariable(
                                            toInsert,
                                            !weAreOnTheVariable
                                          );
                                        }}
                                      >
                                        {colIcon || defaultIcon}
                                      </VarIcon>{' '}
                                      <atoms.CodeVariable>
                                        {colName}
                                      </atoms.CodeVariable>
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
          {(() => {
            let count = 0;
            let sum = new Fraction(0);
            let min: Fraction | null = null;
            let max: Fraction | null = null;

            function lookAtNumbers(num: OneResult) {
              if (!(num instanceof Fraction)) return;

              count++;
              sum = sum.add(num);

              if (min == null || num.compare(min) < 0) {
                min = num;
              }
              if (max == null || num.compare(max) > 0) {
                max = num;
              }
            }
            tableSelectionNumbers.forEach((cols) =>
              cols.forEach(lookAtNumbers)
            );

            if (count && min && max) {
              const average = sum.div(count);
              return (
                <div css={{ width: '250px', marginTop: '20px'}}>
                  <h4 css={minimapTitleStyle}>Table selection</h4>
                  <ul css={{ paddingLeft: '20px' }}>
                    <li>{tableSelectionNumbers[0]?.length ?? 0} x {tableSelectionNumbers.length}</li>
                    <hr />
                    <li><b>Sum:</b> {sum.toString()}</li>
                    <li><b>Min:</b> {min.toString()}</li>
                    <li><b>Max:</b> {max.toString()}</li>
                    <li><b>Avg:</b> {average.toString()}</li>
                  </ul>
                </div>
              );
            }
            return null;
          })()}
        </div>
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
