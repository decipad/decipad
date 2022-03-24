import { css } from '@emotion/react';
import { Node } from 'slate';
import { PlateComponent } from '@decipad/editor-types';
import { primitives } from '@decipad/ui';

const inputStyles = css(primitives.p32Medium, {
  color: primitives.cssVar('strongTextColor'),
  borderRadius: '8px',
  backgroundColor: primitives.cssVar('backgroundColor'),
  ':hover, :focus': {
    backgroundColor: primitives.cssVar('strongHighlightColor'),
  },
  padding: '6px 8px',
  minWidth: '298px',
});

const placeholderStyles = css({
  cursor: 'text',

  // overlap content (blinking caret) and placeholder
  display: 'grid',
  '> span, ::before': {
    gridArea: '1 / 1',
  },
  '::before': {
    ...primitives.p32Medium,
    ...primitives.setCssVar('currentTextColor', primitives.grey400.rgb),
    pointerEvents: 'none',

    content: 'attr(aria-placeholder)',
  },
});

export const EditableExpression: PlateComponent = ({ children, element }) => {
  const content = (element && Node.string(element)) || '';
  return (
    <div
      css={[inputStyles, placeholderStyles]}
      aria-placeholder={!content ? '10' : ''}
    >
      {children}
    </div>
  );
};
