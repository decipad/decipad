import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { primitives } from '@decipad/ui';

const leafStylesByTokenType = {
  number: css({
    ...primitives.setCssVar(
      'currentTextColor',
      primitives.cssVar('strongTextColor')
    ),
    fontSize: '120 rem',
  }),
  identifier: css(primitives.p32Medium, {
    ...primitives.setCssVar(
      'currentTextColor',
      primitives.cssVar('weakTextColor')
    ),
  }),
};

type TokenType = keyof typeof leafStylesByTokenType;

export const CodeSyntax: PlatePluginComponent = ({
  attributes,
  children,
  leaf,
}) => {
  console.log('code syntax', children);
  const leafStyle = leafStylesByTokenType[leaf.tokenType as TokenType];
  return (
    <span {...attributes} css={leafStyle}>
      {children}
    </span>
  );
};
