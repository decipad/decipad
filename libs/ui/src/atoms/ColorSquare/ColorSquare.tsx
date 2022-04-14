import { css } from '@emotion/react';
import { FC, useState } from 'react';

const styles = css({
  width: '24px',
  height: '24px',
  borderRadius: '4px',
});

type ColorSquareProps = {
  readonly color: string;
};

export const ColorSquare = ({ color }: ColorSquareProps): ReturnType<FC> => {
  const [selected, setSelected] = useState(false);
  return (
    <div
      role="option"
      aria-selected={selected}
      onClick={() => setSelected((prev) => !prev)}
      css={[styles, { backgroundColor: color }]}
    />
  );
};
