import { css } from '@emotion/react';

const selectedStyles = css({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  zIndex: 1,
  backgroundColor: 'rgb(255, 220, 66)',
  opacity: 0.3,
});

export interface TableCellBackgroundProps {
  selected?: boolean;
}

export const TableCellBackground = (props: TableCellBackgroundProps) => {
  if (!props.selected) return null;

  return <div contentEditable={false} css={selectedStyles} />;
};
