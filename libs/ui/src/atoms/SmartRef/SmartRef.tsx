import { css } from '@emotion/react';
import { FC } from 'react';
import { CodeVariable } from '../../molecules';
import { cssVar } from '../../primitives';
import { CodeError } from '../CodeError/CodeError';

type SmartRefProps = {
  readonly symbolName?: string;
  readonly defBlockId?: string;
  readonly errorMessage?: string;
  readonly isSelected?: boolean;
};

const smartRefWrapperStyles = (isSelected?: boolean) =>
  css({
    display: 'inline-flex',
    cursor: 'pointer',
    color: cssVar('variableHighlightTextColor'),
    ...(!isSelected ? {} : { backgroundColor: 'rgba(255,0,0,0.1)' }),
  });

export const SmartRef: FC<SmartRefProps> = ({
  symbolName,
  defBlockId,
  errorMessage,
  isSelected,
}: SmartRefProps) => {
  return (
    <span css={smartRefWrapperStyles(isSelected)} contentEditable={false}>
      {symbolName && (
        <CodeVariable defBlockId={defBlockId}>{symbolName}</CodeVariable>
      )}
      {errorMessage && <CodeError message={errorMessage} url="/docs" />}
    </span>
  );
};
