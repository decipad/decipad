import { css } from '@emotion/react';
import { Node } from 'slate';
import { PlatePluginComponent } from '@udecode/plate';
import { useFocused } from 'slate-react';
import { setCssVar, grey400, p32Medium } from '../../primitives';

const inputStyles = css(p32Medium, {});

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
  const focused = useFocused();
  const content = (element && Node.string(element)) || '';
  return (
    <div
      css={[inputStyles, placeholderStyles]}
      aria-placeholder={!content && focused ? '1 km' : ''}
    >
      {children}
    </div>
  );
};
