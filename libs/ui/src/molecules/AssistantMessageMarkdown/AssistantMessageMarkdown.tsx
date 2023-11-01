/* eslint-disable prefer-destructuring */
import { Remark } from 'react-remark';
import { code, cssVar, p14Regular, p16Bold } from '../../primitives';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { FormEvent, useState } from 'react';
import { createContext } from 'vm';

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

function parseList(content: string): ValueMap {
  const map = new Map<string, [string | null, string]>();
  if (content.indexOf('<ol>') !== -1) {
    const list = content.slice(
      content.indexOf('<ol>'),
      content.indexOf('</ol>') + '</ol>'.length
    );
    const parser = new DOMParser();
    const x = parser.parseFromString(list, 'text/html');
    const lists = x.querySelectorAll('li');
    if (lists) {
      for (const l of lists) {
        const unit = l.getAttribute('unit') ?? '';
        const variableName = l.getAttribute('variableName') ?? '';
        const value = l.getAttribute('value') ?? '';
        map.set(variableName, [value, unit]);
      }
    }
  }

  return map;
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
  const userInputs = parseList(text);

  return (
    <div css={contentStyles}>
      <Remark>{text}</Remark>
      {userInputs.size > 0 && (
        <UserInputs id={id} userInputs={userInputs} submit={submit} />
      )}
    </div>
  );
};

const UserInputs: React.FC<{
  id: string;
  userInputs: ValueMap;
  submit: AssistantMessageMarkdownProps['submit'];
}> = ({ id, userInputs, submit }) => {
  const [values, setValues] = useState<Record<string, [string, string]>>(() => {
    const startingValues: Record<string, [string, string]> = {};
    for (const [name, [val, unit]] of userInputs.entries()) {
      startingValues[name] = [val ?? '', unit];
    }
    return startingValues;
  });

  function onSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    submit(id, values);
  }

  return (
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
            onChange={(e) =>
              setValues((v) => ({
                ...v,
                [variableName]: [e.target.value, unit],
              }))
            }
          />
          <figure>{unit}</figure>
        </div>
      ))}
      <footer>
        <button type="submit">Submit</button>
      </footer>
    </StyledInputList>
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
    width: '150px',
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
