import { css } from '@emotion/react';
import { Node } from 'slate';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar, setCssVar, grey400, p32Medium } from '../../primitives';

const inputStyles = css(p32Medium, {
  color: cssVar('strongTextColor'),
  borderRadius: '8px',
  backgroundColor: cssVar('backgroundColor'),
  ':hover, :focus': {
    backgroundColor: cssVar('strongHighlightColor'),
  },
  padding: '6px 8px',
  minWidth: '100%',
});

const placeholderStyles = css({
  cursor: 'text',

  // overlap content (blinking caret) and placeholder
  display: 'grid',
  '> span, ::before': {
    gridArea: '1 / 1',
  },
  '::before': {
    ...p32Medium,
    ...setCssVar('currentTextColor', grey400.rgb),
    pointerEvents: 'none',

    content: 'attr(aria-placeholder)',
  },
});

export const EditableExpression: PlatePluginComponent = ({
  children,
  element,
}) => {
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
