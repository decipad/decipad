import { PlateComponent } from '@decipad/editor-types';
import { primitives } from '@decipad/ui';
import { css } from '@emotion/react';

const inputStyles = css(primitives.p32Medium, {
  color: primitives.cssVar('strongTextColor'),
  borderRadius: '8px',
  backgroundColor: primitives.cssVar('backgroundColor'),
  ':hover, :focus': {
    backgroundColor: primitives.cssVar('strongHighlightColor'),
  },
  textOverflow: 'ellipsis',
  border: '1px solid red',
  minWidth: 200,
  padding: '6px 8px',
});

export const EditableExpression: PlateComponent = ({ children }) => {
  console.log('EditableExpression');
  return <div css={inputStyles}>{children}</div>;
};
