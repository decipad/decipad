import { nanoid } from 'nanoid';
import { useState } from 'react';
import { css } from '@emotion/react';
import { codeBlock } from '../../styles';
import { blue50, blue300 } from '../../primitives';

const bubbleStyles = css(codeBlock.variableStyles, {
  alignItems: 'center',
  gap: '8px',
  backgroundColor: blue50.rgb,
  border: `solid 1px ${blue300.rgb}`,
  padding: '4px 8px',
  borderRadius: '8px',
});

interface LabelProps {
  readonly children: React.ReactNode;
  readonly renderContent: (id: string) => React.ReactNode;
}
export const Label: React.FC<LabelProps> = ({ children, renderContent }) => {
  const id = `label-${useState(nanoid)[0]}`;
  return (
    <div css={bubbleStyles}>
      <label htmlFor={id}>{children}</label>
      {renderContent(id)}
    </div>
  );
};
