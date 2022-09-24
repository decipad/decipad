import { css } from '@emotion/react';
import { FC } from 'react';
import { cssVar } from '../../primitives';

type SmartRefProps = {
  readonly symbolName?: string;
};

const smartRefWrapperStyles = css({
  display: 'inline-flex',
  cursor: 'pointer',
  color: cssVar('variableHighlightTextColor'),
});

export const SmartRef: FC<SmartRefProps> = ({ symbolName }: SmartRefProps) => {
  return (
    <span css={smartRefWrapperStyles}>
      <span contentEditable={false}>{symbolName}</span>
    </span>
  );
};
