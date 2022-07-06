import { PlateComponent } from '@decipad/editor-types';
import { brand600 } from '@decipad/ui';
import { css } from '@emotion/react';

const numberStyles = css({
  color: brand600.rgb
});

export const InlineNumber: PlateComponent = ({ children }) => {
  return (
    <span css={numberStyles}>
    {children}
    </span>
  );
};
