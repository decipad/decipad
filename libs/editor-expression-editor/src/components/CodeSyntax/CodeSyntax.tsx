import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { primitives } from '@decipad/ui';

const leafStyles = {
  number: css(primitives.p32Medium, {
    fontSize: '120 rem',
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
  console.log('CodeSyntax', leaf.tokenType);
  const leafStyle = leafStyles[leaf.tokenType as keyof typeof leafStyles];
  return (
    <span css={leafStyle} {...attributes}>
      {children}
    </span>
  );
};
