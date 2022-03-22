import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { primitives } from '@decipad/ui';

const numberStyles = css({
  fontSize: '120 rem',
  border: '1px solid red',
  backgroundColor: 'pink',
});
const leafStylesByTokenType = {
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
    <span {...attributes} css={numberStyles}>
      {children}
    </span>
  );
};
