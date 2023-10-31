import { Remark } from 'react-remark';
import { code, cssVar, p14Regular, p16Bold } from '../../primitives';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { Button } from '../../atoms';
import {
  FormEvent,
  FormEventHandler,
  useEffect,
  useRef,
  useState,
} from 'react';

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

type AssistantMessageMarkdownProps = {
  readonly text: string;
  readonly userInputs?: Map<
    string,
    { unit: string; value: string | null; isInteractive: boolean }
  >;
  // varName -> [value, unit]
  submit: (values: Record<string, [string, string]>) => void;
};

export const AssistantMessageMarkdown: React.FC<
  AssistantMessageMarkdownProps
> = ({ text, userInputs, submit }) => {
  return (
    <div css={contentStyles}>
      <Remark>{text}</Remark>
      {userInputs instanceof Map && userInputs.size > 0 && (
        <UserInputs userInputs={userInputs} submit={submit} />
      )}
    </div>
  );
};

const UserInputs: React.FC<{
  userInputs: NonNullable<AssistantMessageMarkdownProps['userInputs']>;
  submit: AssistantMessageMarkdownProps['submit'];
}> = ({ userInputs, submit }) => {
  const [values, setValues] = useState<Record<string, [string, string]>>({});

  function onSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    submit(values);
  }
  console.log(Array.from(userInputs.entries()));

  return (
    <StyledInputList onSubmit={onSubmit}>
      {Array.from(userInputs.entries()).map(([variableName, attributes]) => (
        <div key={variableName}>
          <label htmlFor={variableName}>{variableName}</label>
          <input
            id={variableName}
            name={variableName}
            type="number"
            value={values[variableName]?.at(0) ?? ''}
            onChange={(e) =>
              setValues((v) => ({
                ...v,
                [variableName]: [e.target.value, attributes.unit],
              }))
            }
          />
          <span>{attributes.unit}</span>
          <span>{attributes.isInteractive}</span>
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
