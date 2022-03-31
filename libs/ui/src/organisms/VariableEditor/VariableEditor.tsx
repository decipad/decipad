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
