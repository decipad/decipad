import { Remark } from 'react-remark';
import { code, cssVar, p14Regular, p16Bold } from '../../primitives';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { FormEvent, useState } from 'react';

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
  readonly text: string;
  // varName -> [value, unit]
  submit: (values: Record<string, [string, string]>) => void;
};

export const AssistantMessageMarkdown: React.FC<
  AssistantMessageMarkdownProps
> = ({ text, submit }) => {
  console.log(text);
  const userInputs = parseList(text);

  return (
    <div css={contentStyles}>
      <Remark>{text}</Remark>
      {userInputs.size > 0 && (
        <UserInputs userInputs={userInputs} submit={submit} />
      )}
    </div>
  );
};

const UserInputs: React.FC<{
  userInputs: ValueMap;
  submit: AssistantMessageMarkdownProps['submit'];
}> = ({ userInputs, submit }) => {
  const [values, setValues] = useState<Record<string, [string, string]>>(() => {
    const startingValues: Record<string, [string, string]> = {};
    for (const [name, [val, unit]] of userInputs.entries()) {
      startingValues[name] = [val, unit];
    }
    return startingValues;
  });

  function onSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    submit(values);
  }

  console.log(Array.from(userInputs.entries()));
  console.log(values);

  return (
    <StyledInputList onSubmit={onSubmit}>
      {Object.entries(values).map(([variableName, [value, unit]]) => (
        <div key={variableName}>
          <label htmlFor={variableName}>{variableName}</label>
          <input
            id={variableName}
            name={variableName}
            type="number"
            value={value}
            onChange={(e) =>
              setValues((v) => ({
                ...v,
                [variableName]: [e.target.value, unit],
              }))
            }
          />
          <span>{unit}</span>
        </div>
      ))}
      <button type="submit">Submit</button>
    </StyledInputList>
  );
};

const StyledInputList = styled.form({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  div: {
    display: 'flex',
    gap: '4px',
  },
  label: {
    textTransform: 'capitalize',
  },
  input: {
    border: `1px solid ${cssVar('borderDefault')}`,
    backgroundColor: cssVar('backgroundMain'),
    padding: '12px',
    ...p14Regular,
  },
});
