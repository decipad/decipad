/* eslint-disable prefer-regex-literals */
/* eslint-disable prefer-template */
/* eslint-disable operator-assignment */
/* eslint-disable prefer-destructuring */
import { Remark } from 'react-remark';
import { code, cssVar, p14Regular, p16Bold } from '../../primitives';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { FormEvent, useEffect, useState } from 'react';
import { ELEMENT_VARIABLE_DEF } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { useActiveEditor, useEditorController } from '@decipad/notebook-tabs';
import { insertText } from '@udecode/plate';

const contentStyles = css(p14Regular, {
  position: 'relative',
  width: '100%',

  'h1, h2, h3, h4, h5, h6': {
    ...p16Bold,
    margin: 0,
    padding: 6,
  },

  p: {
    padding: 6,
    margin: 0,
  },

  em: {
    fontStyle: 'italic',
  },

  strong: {
    fontWeight: 'bold',
  },

  pre: {
    ...code,
    padding: 6,
    margin: 0,
    width: '100%',
    backgroundColor: cssVar('backgroundHeavy'),
    boxShadow: `0px 1px 0px 1px ${cssVar('borderDefault')}`,
    borderRadius: 8,
    color: cssVar('textHeavy'),

    '& > code': {
      padding: 0,
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
    },
  },

  code: {
    ...code,
    padding: '0.5px 4px 1.5px',
    backgroundColor: cssVar('backgroundHeavy'),
    borderRadius: 4,
    color: cssVar('textHeavy'),
  },

  'ul, ol': {
    margin: 0,
    padding: '0px 0px 0px 20px',

    '& li': {
      margin: '6px 12px',
    },
  },

  ul: {
    listStyle: 'disc',
  },

  ol: {
    listStyle: 'decimal',
  },
});

type ValueMap = Map<string, [string | null, string]>;

const perUnitRegex = new RegExp('Per[A-Z][A-z]*(?:Per|$)');
const numberOfRegex = new RegExp('NumberOf[A-z]*');

function parseList(content: string): [ValueMap, Map<string, string>] {
  const map = new Map<string, [string | null, string]>();
  const calculations = new Map<string, string>();

  const parser = new DOMParser();
  const x = parser.parseFromString(content, 'text/html');

  const lists = x.querySelectorAll('li');
  if (!lists) return [map, calculations];

  for (const l of lists) {
    let unit = l.getAttribute('unit') ?? '';
    const variableName = l.getAttribute('variableName') ?? '';
    const value = l.getAttribute('value') ?? '';

    if (unit === 'number') unit = '';

    if (variableName.includes('Monthly') && !unit.includes('per month'))
      unit = unit + ' per month';
    if (variableName.includes('Yearly') && !unit.includes('per year'))
      unit = unit + ' per year';

    const perMatch = perUnitRegex.exec(variableName);
    if (perMatch) {
      const y = perMatch[0].split('Per')[1];
      unit += ' per ' + y;
    }

    const numberOfMatch = numberOfRegex.exec(variableName);
    if (numberOfMatch) {
      const y = numberOfMatch[0].split('NumberOf')[1];
      unit += ' ' + y;
    }

    map.set(variableName, [value, unit]);
  }

  const calcs = x.querySelectorAll('p');
  for (const calc of calcs) {
    const varName = calc.getAttribute('variableName') ?? '';
    calculations.set(varName, calc.innerText);
  }

  return [map, calculations];
}

type AssistantMessageMarkdownProps = {
  readonly id: string;
  readonly text: string;
  // varName -> [value, unit]
  submit: (id: string, values: Record<string, [string, string]>) => void;
};

export const AssistantMessageMarkdown: React.FC<
  AssistantMessageMarkdownProps
> = ({ id, text, submit }) => {
  const [userInputs, calcs] = parseList(text);

  return (
    <div css={contentStyles}>
      <Remark>{text}</Remark>
      {userInputs.size > 0 && (
        <UserInputs
          id={id}
          userInputs={userInputs}
          submit={submit}
          calcs={calcs}
        />
      )}
    </div>
  );
};

const UserInputs: React.FC<{
  id: string;
  userInputs: ValueMap;
  calcs: Map<string, string>;
  submit: AssistantMessageMarkdownProps['submit'];
}> = ({ id, userInputs, calcs, submit }) => {
  const controller = useEditorController();
  const activeEditor = useActiveEditor(controller);

  const computer = useComputer();
  const varNames = computer.results$.use();

  const [values, setValues] = useState<Record<string, [string, string]>>(() => {
    const startingValues: Record<string, [string, string]> = {};
    for (const [name, [val, unit]] of userInputs.entries()) {
      startingValues[name] = [val ?? '', unit];
    }
    return startingValues;
  });

  useEffect(() => {}, [values, computer, varNames.blockResults, activeEditor]);

  function changeValue(varName: string, value: string, unit: string) {
    if (!activeEditor) return;
    const varNameRes = computer.getVarResult$.get(varName);
    if (!varNameRes || varNameRes.id.length === 0) return;
    const blockId = varNameRes.id;

    const blockIndex = activeEditor.children.findIndex(
      (c) => c.id === blockId
    )!;
    const block = activeEditor.children[blockIndex];

    if (block.type === ELEMENT_VARIABLE_DEF && block.variant === 'slider') {
      const BAD_UNIT = new Set(['number']);
      const betterUnit = BAD_UNIT.has(unit.trim())
        ? ''
        : unit.trim() === 'percent' || unit.trim() === 'percentage'
        ? '%'
        : unit;
      activeEditor.withoutNormalizing(() => {
        insertText(activeEditor, value + betterUnit, {
          at: [blockIndex, 1],
        });
      });
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    submit(id, values);
  }

  return (
    <>
      <StyledInputList onSubmit={onSubmit}>
        {Object.entries(values).map(([variableName, [value, unit]]) => (
          <div key={variableName}>
            <aside>
              <label htmlFor={variableName}>{variableName}</label>
            </aside>
            <span>=</span>
            <input
              id={variableName}
              name={variableName}
              type="number"
              placeholder="0"
              value={value}
              required
              onChange={(e) => {
                changeValue(variableName, e.target.value, unit);
                setValues((v) => ({
                  ...v,
                  [variableName]: [e.target.value, unit],
                }));
              }}
            />
            <figure>{unit}</figure>
          </div>
        ))}
        <footer>
          <button type="submit">Submit</button>
        </footer>
      </StyledInputList>

      <p>Here are the calculations I will insert</p>

      <StyledInputList>
        {Array.from(calcs.entries()).map(([varName, calc]) => (
          <div key={varName}>
            <aside>
              <label>{varName}</label>
            </aside>
            <span>= {calc}</span>
          </div>
        ))}
      </StyledInputList>
    </>
  );
};

const StyledInputList = styled.form({
  display: 'flex',
  flexDirection: 'column',
  div: {
    display: 'flex',
    gap: '4px',
    padding: '8px',
    alignItems: 'center',
    border: `1px solid ${cssVar('borderDefault')}`,
  },
  'div:first-of-type': {
    borderRadius: '12px 12px 0px 0px',
  },
  'div:last-of-type': {
    borderRadius: '0px 0px 12px 12px',
  },
  aside: {
    width: '200px',
    display: 'flex',
  },
  label: {
    flexGrow: '0',
    textTransform: 'capitalize',
    height: '24px',
    padding: '6px 8px',
    alignItems: 'center',
    gap: '4px',
    display: 'flex',
    backgroundColor: cssVar('backgroundHeavy'),
    borderRadius: '5px',
    color: cssVar('textTitle'),
  },
  figure: {
    marginLeft: 'auto',
  },
  input: {
    backgroundColor: cssVar('backgroundMain'),
    padding: '12px',
    height: '24px',
    ...p14Regular,
  },
  footer: {
    paddingTop: '8px',
    width: '100%',
    button: {
      display: 'flex',
      height: '24px',
      padding: '4px 8px',
      alignItems: 'center',
      gap: '4px',
      borderRadius: '5px',
      backgroundColor: cssVar('textSubdued'),
      color: cssVar('backgroundHeavy'),
    },
  },
});
