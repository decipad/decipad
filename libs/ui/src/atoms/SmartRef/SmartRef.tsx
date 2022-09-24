import { css } from '@emotion/react';
import { FC } from 'react';
import { cssVar } from '../../primitives';
import { CodeError } from '../CodeError/CodeError';

type SmartRefProps = {
  readonly symbolName?: string;
  readonly errorMessage?: string;
};

const smartRefWrapperStyles = css({
  display: 'inline-flex',
  cursor: 'pointer',
  color: cssVar('variableHighlightTextColor'),
});

export const SmartRef: FC<SmartRefProps> = ({
  symbolName,
  errorMessage,
}: SmartRefProps) => {
  return (
    <span css={smartRefWrapperStyles}>
      {symbolName && <span contentEditable={false}>{symbolName}</span>}
      {errorMessage && <CodeError message={errorMessage} url="/docs" />}
    </span>
  );
};
