import { css, SerializedStyles } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar, p12Medium } from '../../primitives';

interface FilterBubblesProps {
  icon: ReactNode;
  description: string;
  iconStyles?: SerializedStyles;
}

export const FilterBubbles = ({
  icon,
  iconStyles,
  description,
}: FilterBubblesProps): ReturnType<FC> => {
  return (
    <span css={tagStyle}>
      <span css={[tagInlineStyles, iconStyles]}>{icon}</span>
      <span css={[tagInlineStyles, tagInlineTextAdjustmentForFont]}>
        {description}
      </span>
    </span>
  );
};

const tagStyle = css(p12Medium, {
  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  padding: '2px 6px',
  borderRadius: '4px',
  display: 'flex',
  gap: '4px',
  alignItems: 'center',
});

const tagInlineStyles = css({
  display: 'inline-flex',
  minHeight: '12px',
  minWidth: '12px',
});

const tagInlineTextAdjustmentForFont = css({
  transform: 'translateY(1px)',
});
