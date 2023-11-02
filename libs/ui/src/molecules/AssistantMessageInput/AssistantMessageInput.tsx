import { useEffect, useRef, useState } from 'react';

import { Send } from '../../icons';
import { css } from '@emotion/react';
import { componentCssVars, cssVar, p14Medium } from '../../primitives';
import { useAIChatHistory } from '@decipad/react-contexts';

const wrapperStyles = css({
  position: 'relative',
  padding: '16px',
  width: '100%',
  borderTop: `1px solid ${cssVar('borderDefault')}`,
});

export const modeButtonContainerStyles = css({
  display: 'flex',
  gap: 8,
  marginBottom: 12,
});

export const modeButtonStyles = (isSelected = false) =>
  css(p14Medium, {
    height: 28,
    padding: '1px 8px 0px',
    borderRadius: 4,
    backgroundColor: isSelected
      ? componentCssVars('AIAssistantBackgroundColor')
      : cssVar('backgroundDefault'),
    color: isSelected
      ? componentCssVars('AIAssistantTextColor')
      : cssVar('textSubdued'),
    cursor: 'pointer',

    '&:hover': {
      backgroundColor: isSelected
        ? componentCssVars('AIAssistantBackgroundHoverColor')
        : cssVar('backgroundHeavy'),
      color: isSelected
        ? componentCssVars('AIAssistantTextColor')
        : cssVar('textDefault'),
    },

    '&:active': {
      boxShadow: `0px 0px 0px 2px ${cssVar('backgroundDefault')}`,
    },
  });

export const containerStyles = css({
  display: 'grid',
  gridTemplateColumns: 'auto 24px',
  gap: 8,
  minHeight: 40,
  width: '100%',
  backgroundColor: cssVar('backgroundDefault'),
  borderRadius: 8,
  alignItems: 'center',
  padding: '8px 12px 8px 16px',
});

const inputStyles = css(p14Medium, {
  width: '100%',
  height: '100%',
  lineHeight: '20px',
  padding: 0,
  margin: '2px 0px',
  border: 'none',
  outline: 'none',
  resize: 'none',
  color: cssVar('textHeavy'),
  backgroundColor: 'transparent',

  '&::placeholder': {
    color: cssVar('textSubdued'),
  },
});

const submitButtonStyles = css({
  height: 24,
  width: 24,
  borderRadius: 6,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: 'none',
  outline: 'none',
  cursor: 'pointer',

  '&:hover': {
    backgroundColor: cssVar('backgroundHeavy'),
  },

  '&:disabled': {
    cursor: 'not-allowed',
    pointerEvents: 'none',

    '& svg': {
      '& path': {
        stroke: cssVar('textDisabled'),
      },
    },
  },

  '& svg': {
    width: 18,
    height: 18,

    '& path': {
      stroke: cssVar('textDefault'),
    },
  },
});

/* eslint decipad/css-prop-named-variable: 0 */
type AssistantMessageInputProps = {
  readonly isLocked: boolean;
  readonly onSubmit: (text: string) => void;
};

export const AssistantMessageInput: React.FC<AssistantMessageInputProps> = ({
  isLocked,
  onSubmit,
}) => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const [selectedMode, setSelectedMode] = useAIChatHistory((state) => [
    state.selectedMode,
    state.setSelectedMode,
  ]);

  const isDisabled = isLocked || value === '';

  const resetInput = () => {
    setValue('');
  };

  useEffect(() => {
    handleTextAreaChange();
  }, [value]);

  const handleSubmit = () => {
    onSubmit(value);
    resetInput();
  };

  const handleTextAreaChange = () => {
    const textarea = inputRef.current;

    if (textarea === null) return;

    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();

      if (isDisabled) {
        return;
      }

      handleSubmit();
    }
  };

  const handleForm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isDisabled) {
      return;
    }

    handleSubmit();
  };

  return (
    <form css={wrapperStyles} onSubmit={handleForm}>
      <div css={modeButtonContainerStyles}>
        <button
          css={modeButtonStyles(selectedMode === 'ask')}
          onClick={() => setSelectedMode('ask')}
        >
          Explain
        </button>
        <button
          css={modeButtonStyles(selectedMode === 'create')}
          onClick={() => setSelectedMode('create')}
        >
          Model
        </button>
        <button
          css={modeButtonStyles(selectedMode === 'assist')}
          onClick={() => setSelectedMode('assist')}
        >
          Assist
        </button>
      </div>
      <div css={containerStyles}>
        <textarea
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.currentTarget.value)}
          rows={1}
          css={inputStyles}
          onKeyDown={handleKeyDown}
          placeholder="What can I do for you?"
        />

        <button type="submit" disabled={isDisabled} css={submitButtonStyles}>
          <Send />
        </button>
      </div>
    </form>
  );
};
