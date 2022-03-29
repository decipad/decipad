import { css } from '@emotion/react';
import { FC, ReactNode, ComponentProps } from 'react';
import { CodeError } from '../../atoms';

const baseWrapperStyles = css({
  width: '100%',
  display: 'grid',
  overflow: 'hidden',
});

const errorContainerStyles = css({
  alignSelf: 'center',
  padding: '0.5rem',
});

interface ExpressionEditorProps {
  error?: ComponentProps<typeof CodeError>;
  children?: ReactNode;
}

export const ExpressionEditor = ({
  error,
  children,
}: ExpressionEditorProps): ReturnType<FC> => {
  return (
    <div
      css={[
        baseWrapperStyles,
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
