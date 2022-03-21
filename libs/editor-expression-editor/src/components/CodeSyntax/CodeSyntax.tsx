import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { primitives } from '@decipad/ui';

const leafStylesByTokenType = {
  number: css(primitives.p32Medium, {
    fontSize: '120 rem',
    border: '1px solid red',
  }),
  identifier: css(primitives.p32Medium, {
    color: primitives.grey700.rgb,
  }),
};

type TokenType = keyof typeof leafStylesByTokenType;

export const CodeSyntax: PlatePluginComponent = ({
  attributes,
  children,
  leaf,
}) => {
  console.log('CodeSyntax', leaf);
  const leafStyle = leafStylesByTokenType[leaf.tokenType as TokenType];
  console.log(leafStyle);
  return (
    <span {...attributes} css={leafStyle}>
      {children}
    </span>
  );
};
