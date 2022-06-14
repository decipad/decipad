import { css } from '@emotion/react';
import { blue300 } from '../../primitives';

const dropLineCommonStyles = css({
  backgroundColor: blue300.rgb,
});

export const dropLineHeight = 3;
const dropLineThicknessPx = `${dropLineHeight}px`;

const dropLineBlockStyles = css({
  height: dropLineThicknessPx,
  border: 'none',
  borderRadius: '4px',
  backgroundColor: blue300.rgb,
});

const dropLineTableStyles = css({
  borderRadius: 'unset',
});

const dropLineTableColumnStyles = css({
  position: 'absolute',
  height: '200vh',
  width: dropLineThicknessPx,
});

const dropLineVerticalStyles = css({
  position: 'absolute',
  height: '32px',
  width: dropLineThicknessPx,
});

export type DropLineProps =
  | undefined
  | {
      variant?: 'block' | 'table' | 'inline' | 'table-col';
    };

export const DropLine = ({
  variant = 'block',
}: DropLineProps = {}): ReturnType<React.FC> => {
  if (['block', 'table', 'table-col'].includes(variant)) {
    return (
      <hr
        contentEditable={false}
        role="presentation"
        aria-label="Drop Line"
        css={[
          dropLineCommonStyles,
          dropLineBlockStyles,
          variant.startsWith('table') && dropLineTableStyles,
          variant === 'table-col' && dropLineTableColumnStyles,
        ]}
      />
    );
  }

  return (
    <span
      contentEditable={false}
      role="presentation"
      aria-label="Drop"
      css={[dropLineCommonStyles, dropLineVerticalStyles]}
    >
      &nbsp;
    </span>
  );
};
