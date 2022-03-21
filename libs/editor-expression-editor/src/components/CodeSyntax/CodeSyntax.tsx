import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { primitives } from '@decipad/ui';

const leafStyles = {
  number: css(primitives.p32Medium, {
    fontSize: '60 rem',
  }),
  identifier: css(primitives.p32Medium, {
    color: primitives.grey700.rgb,
  }),
};

export const CodeSyntax: PlatePluginComponent = ({
  attributes,
  children,
  leaf,
}) => {
  console.log('CodeSyntax');
  const leafStyle = leafStyles[leaf.tokenType as keyof typeof leafStyles];
  return (
    <span style={{ backgroundColor: 'pink' }} css={leafStyle} {...attributes}>
      {children}
    </span>
  );
};
