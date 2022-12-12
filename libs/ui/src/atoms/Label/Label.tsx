import { nanoid } from 'nanoid';
import { useState } from 'react';
import { css } from '@emotion/react';
import { codeBlock } from '../../styles';
import { cssVar } from '../../primitives';

// If we get further types of labels,
// consider pulling up the bubble styles into some Bubble Label molecule
// and making this just about the label text and id behavior.

const labelContainerStyles = css({
  display: 'flex',
  flexWrap: 'nowrap',
  gap: '4px',
});

const bubbleStyles = css(codeBlock.variableStyles, {
  padding: '4px 8px',
  borderRadius: '8px',

  backgroundColor: cssVar('highlightColor'),
  border: `solid 1px ${cssVar('strongerHighlightColor')}`,
  ':hover': {
    backgroundColor: cssVar('strongHighlightColor'),
  },
});

const baseLabelStyles = css({
  whiteSpace: 'nowrap',
  lineHeight: '1.5em',
});

interface LabelProps {
  readonly children: React.ReactNode;
  readonly renderContent: (id: string) => React.ReactNode;
}
export const Label: React.FC<LabelProps> = ({ children, renderContent }) => {
  const id = `label-${useState(nanoid)[0]}`;
  return (
    <div css={labelContainerStyles}>
      <label css={baseLabelStyles} htmlFor={id}>
        {children}
      </label>
      <div css={bubbleStyles}>{renderContent(id)}</div>
    </div>
  );
};
