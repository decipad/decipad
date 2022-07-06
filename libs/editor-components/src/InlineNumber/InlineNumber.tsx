import { PlateComponent } from '@decipad/editor-types';
import { brand600, setCssVar } from '@decipad/ui';
import { css } from '@emotion/react';

const numberStyles = css(setCssVar('currentTextColor', brand600.rgb), {});

export const InlineNumber: PlateComponent = ({ children }) => {
  return (
    <span css={numberStyles}>
    {children}
    </span>
  );
};
