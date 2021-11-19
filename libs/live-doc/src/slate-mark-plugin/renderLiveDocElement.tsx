import { PlateRenderElementProps } from '@udecode/plate-core';
import { css } from '@emotion/react';
import { ATTRIBUTE_DECILIVEDOC_VARNAME } from './defaults';

const classes = css({
  '&:before': {
    content: '"$"',
  },
});

export const renderLiveDocElement =
  () =>
  (props: PlateRenderElementProps): JSX.Element => {
    const { attributes, children, element } = props;
    const varName = element[ATTRIBUTE_DECILIVEDOC_VARNAME];
    if (varName) {
      return <span css={classes}>${varName}</span>;
    }
    return <span {...attributes}>{children}</span>;
  };
