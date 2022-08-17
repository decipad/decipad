import { css } from '@emotion/react';
import { cssVar, p8Regular } from '../../primitives';
import { Tooltip } from '../Tooltip/Tooltip';

// If we get further types of labels,
// consider pulling up the bubble styles into some Bubble Label molecule
// and making this just about the label text and id behavior.

const bubbleStyles = css(p8Regular, {
  padding: '4px 8px',
  borderRadius: '8px',
  backgroundColor: cssVar('tagBackgroundColor'),
  border: `solid 1px ${cssVar('tagBorderColor')}`,
  color: cssVar('tagTextColor'),
});

interface TagProps {
  readonly children: React.ReactNode;
  readonly explanation?: React.ReactNode;
}
export const Tag: React.FC<TagProps> = ({ children, explanation }) => {
  const tooltipTrigger = <span css={bubbleStyles}>{children}</span>;
  return <Tooltip trigger={tooltipTrigger}>{explanation}</Tooltip>;
};
