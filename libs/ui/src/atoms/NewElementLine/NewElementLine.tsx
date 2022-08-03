import { css } from '@emotion/react';
import { FC } from 'react';
import { blue200 } from '../../primitives';

const parentWrapper = css({
  position: 'relative',
  width: '100%',
  height: 0,
});
const addElementLineWrapper = css({
  width: '100%',
  height: 20,
  paddingTop: 4,
  paddingBottom: 4,
  position: 'absolute',
  justifyContent: 'center',
  alignItems: 'center',
  display: 'flex',
  opacity: 0,
  cursor: 'copy',
  transition: 'all 0.5s ease',
  '&:hover': {
    opacity: 1,
  },
});

const addElementLine = css({
  width: '100%',
  height: 3,
  backgroundColor: blue200.rgb,
});

interface NewElementLineProps {
  readonly onAdd: (() => void) | undefined;
}

export const NewElementLine = ({
  onAdd,
}: NewElementLineProps): ReturnType<FC> => {
  return (
    <div css={parentWrapper}>
      <div css={addElementLineWrapper} onClick={onAdd}>
        <span css={addElementLine} />
      </div>
    </div>
  );
};
