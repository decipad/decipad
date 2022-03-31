import { css } from '@emotion/react';
import { FC, ReactNode, ComponentProps } from 'react';
import { CodeError } from '../../atoms';
import {
  cssVar,
  grey100,
  grey400,
  p32Medium,
  setCssVar,
} from '../../primitives';

const baseWrapperStyles = css({
  width: '100%',
  display: 'grid',
  overflow: 'hidden',
});

const numberInputStyles = css(p32Medium, {
  color: cssVar('strongTextColor'),
  borderRadius: '8px',
  backgroundColor: grey100.rgb,
  minWidth: 0,
  padding: '3px 8px',
});

const placeholderStyles = css({
  cursor: 'text',

  // overlap content (blinking caret) and placeholder
  display: 'grid',
  '> span, ::before': {
    gridArea: '1 / 1',
  },
  '::before': {
    ...p32Medium,
    ...setCssVar('currentTextColor', grey400.rgb),
    pointerEvents: 'none',

    content: 'attr(aria-placeholder)',
  },
});

const errorContainerStyles = css({
  alignSelf: 'center',
  justifySelf: 'center',
});

interface VariableEditorProps {
  error?: ComponentProps<typeof CodeError>;
  children?: ReactNode;
}

export const VariableEditor = ({
  error,
  children,
}: VariableEditorProps): ReturnType<FC> => {
  return (
    <div
      css={[
        baseWrapperStyles,
        numberInputStyles,
        placeholderStyles,
        { gridTemplateColumns: error ? '1fr 24px' : '1fr' },
      ]}
    >
      {children}
      {error && (
        <div css={errorContainerStyles}>
          <CodeError {...error} />
        </div>
      )}
    </div>
  );
};
